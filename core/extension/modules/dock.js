import Clutter from 'gi://Clutter';
import GLib from 'gi://GLib';
import Shell from 'gi://Shell';
import St from 'gi://St';

import * as AppFavorites from 'resource:///org/gnome/shell/ui/appFavorites.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

export class GGDockModule {
    constructor(core) {
        this.id = 'dock';
        this.name = 'GG Dock';
        this._core = core;
        this._logger = core?.logger ?? null;
        this._enabled = false;
        this._container = null;
        this._box = null;
        this._signals = [];
        this._settingsIds = [];
        this._blurEffect = null;
        this._nativeDashTargets = [];
        this._dockRect = null;
        this._autohideHidden = false;
        this._dodgeHidden = false;
        this._timers = [];
        this._hideTimerId = null;
        this._items = new Map();
        this._appSystem = Shell.AppSystem.get_default();
        this._appFavorites = AppFavorites.getAppFavorites();
        this._tracker = Shell.WindowTracker.get_default();
    }

    enable() {
        if (this._enabled)
            return;

        this._container = new St.Bin({
            name: 'gg-dock-container',
            style_class: 'gg-dock-container',
            reactive: true,
            can_focus: false,
            x_align: Clutter.ActorAlign.CENTER,
            y_align: Clutter.ActorAlign.END,
            x_expand: true,
            y_expand: true,
        });

        this._box = new St.BoxLayout({
            style_class: 'gg-dock',
            vertical: false,
            reactive: true,
        });
        this._container.set_child(this._box);

        Main.layoutManager.addChrome(this._container, {
            affectsStruts: false,
            trackFullscreen: true,
        });

        this._connectSignals();
        this._connectSettings();
        this._rebuild();
        this._reposition();
        this._applyBlur();
        this._applyDynamicStyles();
        this._animateIn();

        this._enabled = true;
        this._syncNativeDash();
        this._connectAutohide();
        this._syncDodge();
        this._logger?.info('Dock module enabled');
    }

    disable() {
        if (!this._enabled)
            return;

        this._disconnectSignals();
        this._disconnectSettings();
        this._clearTimers();
        this._removeBlur();
        this._restoreNativeDash();
        this._items.clear();
        if (this._box)
            this._clearDynamicStyles();
        if (this._container) {
            Main.layoutManager.removeChrome(this._container);
            this._container.destroy();
            this._container = null;
        }
        this._box = null;
        this._enabled = false;
        this._logger?.info('Dock module disabled');
    }

    _connectSignals() {
        this._connect(this._appFavorites, 'changed', () => this._rebuild());
        this._connect(this._appSystem, 'installed-changed', () => this._rebuild());
        this._connect(this._appSystem, 'app-state-changed', () => this._rebuild());
        this._connect(this._tracker, 'tracked-windows-changed', () => { this._refreshStates(); this._syncDodge(); });
        this._connect(global.window_manager, 'switch-workspace', () => { this._refreshStates(); this._syncDodge(); });
        this._connect(global.display, 'notify::focus-window', () => { this._refreshStates(); this._syncDodge(); });
        this._connect(Main.layoutManager, 'monitors-changed', () => this._reposition());
    }

    _connect(obj, signal, cb) {
        if (!obj)
            return;
        const id = obj.connect(signal, cb);
        this._signals.push({obj, id});
    }

    _disconnectSignals() {
        for (const {obj, id} of this._signals) {
            try { obj.disconnect(id); } catch (_e) {}
        }
        this._signals = [];
    }

    _clearTimers() {
        for (const id of this._timers) {
            try { GLib.source_remove(id); } catch (_e) {}
        }
        this._timers = [];
        this._hideTimerId = null;
    }

    _cancelHideTimer() {
        if (this._hideTimerId === null)
            return;
        try { GLib.source_remove(this._hideTimerId); } catch (_e) {}
        this._timers = this._timers.filter(id => id !== this._hideTimerId);
        this._hideTimerId = null;
    }

    _settings() {
        return this._core?.settings ?? this._core?._settings ?? null;
    }

    _connectSettings() {
        const settings = this._settings();
        if (!settings)
            return;
        for (const key of ['dock-blur-sigma', 'dock-opacity', 'dock-radius', 'dock-brightness', 'dock-spacing', 'dock-padding', 'dock-autohide']) {
            try {
                const id = settings.connect(`changed::${key}`, () => this._onSettingsChanged());
                this._settingsIds.push(id);
            } catch (_e) {}
        }
        for (const key of ['dock-icon-size', 'dock-position']) {
            try {
                const id = settings.connect(`changed::${key}`, () => {
                    this._rebuild();
                    this._reposition();
                    this._applyDynamicStyles();
                    this._refreshStates();
                });
                this._settingsIds.push(id);
            } catch (_e) {}
        }
        for (const key of ['dock-running-indicator', 'dock-indicator-style']) {
            try {
                const id = settings.connect(`changed::${key}`, () => this._refreshStates());
                this._settingsIds.push(id);
            } catch (_e) {}
        }
        try {
            const id = settings.connect('changed::dock-edge-margin', () => this._reposition());
            this._settingsIds.push(id);
        } catch (_e) {}
        try {
            const id = settings.connect('changed::hide-native-dash', () => this._syncNativeDash());
            this._settingsIds.push(id);
        } catch (_e) {}
        try {
            const id = settings.connect('changed::dock-dodge', () => this._syncDodge());
            this._settingsIds.push(id);
        } catch (_e) {}
    }

    _disconnectSettings() {
        const settings = this._settings();
        if (settings) {
            for (const id of this._settingsIds) {
                try { settings.disconnect(id); } catch (_e) {}
            }
        }
        this._settingsIds = [];
    }

    _onSettingsChanged() {
        if (!this._enabled)
            return;
        this._applyBlur();
        this._applyDynamicStyles();
        this._syncAutohide();
    }

    _getInt(key, fallback) {
        try {
            return this._settings()?.get_int(key) ?? fallback;
        } catch (_e) {
            return fallback;
        }
    }

    _getDouble(key, fallback) {
        try {
            return this._settings()?.get_double(key) ?? fallback;
        } catch (_e) {
            return fallback;
        }
    }

    _getString(key, fallback) {
        try {
            return this._settings()?.get_string(key) ?? fallback;
        } catch (_e) {
            return fallback;
        }
    }

    _getBool(key, fallback) {
        try {
            return this._settings()?.get_boolean(key) ?? fallback;
        } catch (_e) {
            return fallback;
        }
    }

    _reposition() {
        if (!this._container || !this._box)
            return;
        const monitor = Main.layoutManager.primaryMonitor;
        if (!monitor) {
            this._container.hide();
            return;
        }
        const pos = this._getString('dock-position', 'bottom');
        const margin = Math.max(0, Math.min(120, this._getInt('dock-edge-margin', 8)));
        const vertical = pos === 'left' || pos === 'right';
        this._box.vertical = vertical;

        if (vertical) {
            const width = 84;
            const height = monitor.height - margin * 2;
            const x = pos === 'left'
                ? monitor.x + margin
                : monitor.x + monitor.width - width - margin;
            const y = monitor.y + margin;
            this._container.x_align = pos === 'left' ? Clutter.ActorAlign.START : Clutter.ActorAlign.END;
            this._container.y_align = Clutter.ActorAlign.CENTER;
            this._container.set_position(x, y);
            this._container.set_size(width, height);
            this._dockRect = {x, y, width, height, pos};
        } else {
            const width = monitor.width;
            const height = 84;
            const x = monitor.x;
            const y = monitor.y + monitor.height - height - margin;
            this._container.x_align = Clutter.ActorAlign.CENTER;
            this._container.y_align = Clutter.ActorAlign.END;
            this._container.set_position(x, y);
            this._container.set_size(width, height);
            this._dockRect = {x, y, width, height, pos};
        }
        this._container.show();
        this._syncAutohide();
    }

    _rebuild() {
        if (!this._box)
            return;
        this._box.destroy_all_children();
        this._items.clear();

        const apps = this._getApps();
        for (const app of apps) {
            const {btn, indicator} = this._createAppButton(app);
            this._box.add_child(btn);
            this._items.set(app.get_id(), {app, btn, indicator});
        }
        this._refreshStates();
    }

    _getApps() {
        const favs = this._appFavorites.getFavorites();
        const seen = new Set(favs.map(a => a.get_id()));
        const running = this._appSystem.get_running().filter(a => !seen.has(a.get_id()));
        return [...favs, ...running];
    }

    _createIndicator() {
        return new St.BoxLayout({
            style_class: 'gg-dock-indicator',
            vertical: false,
            x_align: Clutter.ActorAlign.CENTER,
            reactive: false,
        });
    }

    _createAppButton(app) {
        const btn = new St.Button({
            style_class: 'gg-dock-item',
            reactive: true,
            can_focus: true,
            track_hover: true,
        });

        const iconSize = Math.max(20, Math.min(96, this._getInt('dock-icon-size', 42)));
        const icon = app.create_icon_texture(iconSize);
        icon.style_class = 'gg-dock-icon';

        const indicator = this._createIndicator();
        const inner = new St.BoxLayout({
            vertical: true,
            x_align: Clutter.ActorAlign.CENTER,
            style_class: 'gg-dock-item-inner',
        });
        inner.add_child(icon);
        inner.add_child(indicator);
        btn.set_child(inner);

        btn.set_pivot_point(0.5, 1.0);
        btn.connect('notify::hover', () => {
            const hover = btn.hover;
            const profile = this._getString('animation-profile', 'dynamic');
            if (profile === 'none') {
                btn.scale_x = 1.0;
                btn.scale_y = 1.0;
                btn.translation_y = 0;
                return;
            }
            const dynamic = profile === 'dynamic';
            const mag = Math.max(1.0, Math.min(2.5, this._getDouble('dock-magnification', 1.12)));
            const scale = hover ? (dynamic ? mag : 1 + (mag - 1) * 0.5) : 1.0;
            const lift = hover ? (dynamic ? -3 : -1) : 0;
            const duration = dynamic ? 140 : 110;
            const mode = dynamic
                ? (Clutter.AnimationMode.EASE_OUT_BACK ?? Clutter.AnimationMode.EASE_OUT_QUAD)
                : Clutter.AnimationMode.EASE_OUT_QUAD;
            try {
                btn.ease({
                    scale_x: scale,
                    scale_y: scale,
                    translation_y: lift,
                    duration,
                    mode,
                });
            } catch (_e) {
                btn.scale_x = scale;
                btn.scale_y = scale;
                btn.translation_y = lift;
            }
        });

        btn.connect('clicked', () => this._launchApp(app, btn));
        btn.connect('button-press-event', (_actor, event) => {
            if (event.get_button() === 3) {
                // Right click - for MVP, just activate/focus
                this._activateApp(app);
                return Clutter.EVENT_STOP;
            }
            return Clutter.EVENT_PROPAGATE;
        });

        return {btn, indicator};
    }

    /**
     * Refresh running/focused state without rebuilding the dock actors.
     * Every indicator style goes through the same state machine so dot, dots,
     * line and none all react identically to app activation.
     */
    _refreshStates() {
        for (const item of this._items.values())
            this._updateIndicator(item);
    }

    _updateIndicator(item) {
        const {app, btn, indicator} = item;
        if (!btn || !indicator)
            return;

        const style = this._getString('dock-indicator-style', 'dot');
        const enabled = this._getBool('dock-running-indicator', true) && style !== 'none';
        const running = app.get_n_windows() > 0;
        const focused = this._tracker.focus_app === app;

        btn.remove_style_class_name('gg-dock-item-running');
        btn.remove_style_class_name('gg-dock-item-focused');
        if (running)
            btn.add_style_class_name('gg-dock-item-running');
        if (focused)
            btn.add_style_class_name('gg-dock-item-focused');

        indicator.destroy_all_children();
        indicator.style_class = `gg-dock-indicator gg-dock-indicator-${style}`;

        // Always keep one marker so icon geometry is identical for all styles.
        if (!enabled) {
            const hidden = new St.Widget({style_class: 'gg-dock-dot'});
            hidden.opacity = 0;
            indicator.add_child(hidden);
            return;
        }

        if (!running) {
            indicator.add_child(new St.Widget({
                style_class: 'gg-dock-dot gg-dock-dot-idle',
            }));
            return;
        }

        const focusedClass = focused ? ' gg-dock-dot-focused' : '';
        if (style === 'dots') {
            const count = Math.min(4, Math.max(1, app.get_windows().length));
            for (let i = 0; i < count; i++) {
                indicator.add_child(new St.Widget({
                    style_class: `gg-dock-dot gg-dock-dot-running${focusedClass}`,
                }));
            }
            return;
        }

        const shapeClass = style === 'line' ? ' gg-dock-dot-line' : '';
        indicator.add_child(new St.Widget({
            style_class: `gg-dock-dot${shapeClass} gg-dock-dot-running${focusedClass}`,
        }));
    }

    _launchApp(app, btn) {
        if (!app || !this._enabled)
            return;

        const profile = this._getString('animation-profile', 'dynamic');
        const animate = this._getBool('dock-launch-animation', true) && profile !== 'none';
        const dynamic = profile === 'dynamic';

        if (!animate || !btn) {
            this._activateApp(app);
            return;
        }

        const scale = Math.max(1, Math.min(2, this._getDouble('dock-launch-scale', 1.25)));
        const bounce = Math.max(0, Math.min(15, this._getDouble('dock-launch-bounce', 6)));
        const hold = Math.max(80, Math.min(400, this._getInt('dock-launch-duration', 150)));
        const intensity = dynamic ? 1 : 0.6;
        const peak = 1 + (scale - 1) * intensity;
        const wobble = bounce * intensity;
        const activateDelay = Math.round(hold * (dynamic ? 1 : 0.8));
        const resetDelay = activateDelay + Math.round(hold * (dynamic ? 0.8 : 0.5));

        try {
            btn.set_pivot_point(0.5, 1.0);
            btn.ease({
                scale_x: peak,
                scale_y: peak,
                rotation_angle_z: -wobble,
                translation_y: -4,
                duration: Math.max(60, Math.round(activateDelay * 0.6)),
                mode: Clutter.AnimationMode.EASE_OUT_QUAD,
            });
        } catch (_e) {}

        const activateId = GLib.timeout_add(GLib.PRIORITY_DEFAULT, activateDelay, () => {
            this._activateApp(app);
            this._timers = this._timers.filter(id => id !== activateId);
            return GLib.SOURCE_REMOVE;
        });
        this._timers.push(activateId);

        const resetId = GLib.timeout_add(GLib.PRIORITY_DEFAULT, resetDelay, () => {
            try {
                btn.ease({
                    scale_x: 1,
                    scale_y: 1,
                    rotation_angle_z: 0,
                    translation_y: 0,
                    duration: dynamic ? 180 : 120,
                    mode: dynamic
                        ? (Clutter.AnimationMode.EASE_OUT_BACK ?? Clutter.AnimationMode.EASE_OUT_QUAD)
                        : Clutter.AnimationMode.EASE_OUT_QUAD,
                });
            } catch (_e) {}
            this._timers = this._timers.filter(id => id !== resetId);
            return GLib.SOURCE_REMOVE;
        });
        this._timers.push(resetId);
    }

    _activateApp(app) {
        if (!app)
            return;
        const windows = app.get_windows();
        const focused = this._tracker.focus_app === app;
        if (focused && windows.length > 0) {
            // Simple toggle: minimize if focused (MVP behavior)
            windows[0].minimize();
            return;
        }
        if (windows.length > 0) {
            Main.activateWindow(windows[0]);
            return;
        }
        app.activate();
    }

    _applyBlur() {
        const target = this._box;
        if (!target)
            return;
        try {
            const sigma = this._getInt('dock-blur-sigma', 24);
            if (sigma <= 0) {
                this._removeBlur();
                return;
            }
            const brightness = this._getDouble('dock-brightness', 0.80);
            let effect = target.get_effect('gg-dock-blur');
            if (!effect) {
                effect = new Shell.BlurEffect({
                    brightness,
                    mode: Shell.BlurMode?.BACKGROUND ?? 0,
                });
                target.add_effect_with_name('gg-dock-blur', effect);
            }
            effect.brightness = brightness;
            if ('sigma' in effect)
                effect.sigma = sigma;
            if ('radius' in effect)
                effect.radius = sigma;
            this._blurEffect = effect;
        } catch (error) {
            this._blurEffect = null;
            this._logger?.warn(`Dock blur unavailable, CSS fallback: ${error}`);
        }
    }

    _removeBlur() {
        const target = this._box;
        if (!target) {
            this._blurEffect = null;
            return;
        }
        try {
            if (target.get_effect('gg-dock-blur'))
                target.remove_effect_by_name('gg-dock-blur');
        } catch (error) {
            this._logger?.warn(`Dock blur cleanup failed: ${error}`);
        } finally {
            this._blurEffect = null;
        }
    }

    _applyDynamicStyles() {
        if (!this._box)
            return;
        const opacity = Math.max(0, Math.min(1, this._getDouble('dock-opacity', 0.42)));
        const radius = Math.max(0, Math.min(64, this._getInt('dock-radius', 22)));
        const spacing = Math.max(0, Math.min(48, this._getInt('dock-spacing', 6)));
        const padding = Math.max(0, Math.min(64, this._getInt('dock-padding', 10)));
        this._box.set_style(
            `background-color: rgba(34, 30, 26, ${opacity.toFixed(2)}); ` +
            `border-radius: ${radius}px; ` +
            `spacing: ${spacing}px; ` +
            `padding: ${padding}px;`
        );
    }

    _clearDynamicStyles() {
        if (!this._box)
            return;
        try {
            this._box.set_style(null);
        } catch (_e) {}
    }

    _syncNativeDash() {
        if (!this._enabled || !this._getBool('hide-native-dash', true)) {
            this._restoreNativeDash();
            return;
        }
        if (this._nativeDashTargets.length === 0)
            this._hideNativeDash();
    }

    _hideNativeDash() {
        const overview = Main.overview;
        const candidates = [
            overview?.dash,
            overview?.dash?.actor,
            overview?._dash,
            overview?._dash?.actor,
            overview?.dashActor,
            overview?._dashActor,
            overview?._dashContainer,
        ].filter(Boolean);
        const seen = new Set();
        for (const actor of candidates) {
            if (seen.has(actor) || typeof actor.hide !== 'function')
                continue;
            seen.add(actor);
            try {
                this._nativeDashTargets.push({actor, visible: actor.visible});
                actor.hide();
            } catch (_e) {}
        }
    }

    _restoreNativeDash() {
        for (const {actor, visible} of this._nativeDashTargets) {
            try {
                if (visible && typeof actor.show === 'function')
                    actor.show();
            } catch (_e) {}
        }
        this._nativeDashTargets = [];
    }

    _connectAutohide() {
        this._connect(global.stage, 'motion-event', () => this._syncAutohide());
        this._syncAutohide();
    }

    _syncDodge() {
        if (!this._enabled) {
            this._dodgeHidden = false;
            return;
        }
        if (!this._getBool('dock-dodge', false)) {
            this._dodgeHidden = false;
            this._syncAutohide();
            return;
        }
        const windows = this._tracker?.focus_app?.get_windows?.() ?? [];
        this._dodgeHidden = windows.some(w =>
            w.get_maximized_vertically?.() || w.is_fullscreen?.()
        );
        this._syncAutohide();
    }

    _syncAutohide() {
        if (!this._enabled || !this._container || !this._dockRect)
            return;
        const speed = Math.max(0.1, Math.min(2, this._getDouble('dock-autohide-speed', 0.5)));
        const duration = Math.round(180 / speed);
        const setVisible = visible => {
            if (!visible) {
                this._cancelHideTimer();
                try {
                    this._container.ease({
                        opacity: 0,
                        duration,
                        mode: Clutter.AnimationMode.EASE_OUT_QUAD,
                    });
                } catch (_e) {}
                const id = GLib.timeout_add(GLib.PRIORITY_DEFAULT, duration + 30, () => {
                    try { this._container.hide(); } catch (_e) {}
                    this._hideTimerId = null;
                    this._timers = this._timers.filter(t => t !== id);
                    return GLib.SOURCE_REMOVE;
                });
                this._hideTimerId = id;
                this._timers.push(id);
            } else {
                this._cancelHideTimer();
                this._container.show();
                try {
                    this._container.ease({
                        opacity: 255,
                        duration,
                        mode: Clutter.AnimationMode.EASE_OUT_QUAD,
                    });
                } catch (_e) {
                    this._container.opacity = 255;
                }
            }
            this._autohideHidden = !visible;
        };

        if (this._dodgeHidden) {
            if (!this._autohideHidden)
                setVisible(false);
            return;
        }
        if (!this._getBool('dock-autohide', false)) {
            if (this._autohideHidden)
                setVisible(true);
            return;
        }

        const [px, py] = global.get_pointer();
        const {x, y, width, pos} = this._dockRect;
        const threshold = 24;
        let near = false;
        if (pos === 'bottom')
            near = py >= y - threshold;
        else if (pos === 'left')
            near = px <= x + width + threshold;
        else if (pos === 'right')
            near = px >= x - threshold;

        if (near && this._autohideHidden)
            setVisible(true);
        else if (!near && !this._autohideHidden)
            setVisible(false);
    }

    _animateIn() {
        if (!this._container)
            return;
        const profile = this._getString('animation-profile', 'dynamic');
        if (profile === 'none')
            return;
        const dynamic = profile === 'dynamic';
        const pos = this._getString('dock-position', 'bottom');
        const offset = dynamic ? 18 : 8;
        try {
            this._container.translation_x = pos === 'left' ? -offset : pos === 'right' ? offset : 0;
            this._container.translation_y = pos === 'bottom' ? offset : 0;
            this._container.opacity = 0;
            this._container.ease({
                translation_x: 0,
                translation_y: 0,
                opacity: 255,
                duration: dynamic ? 220 : 160,
                mode: dynamic
                    ? (Clutter.AnimationMode.EASE_OUT_BACK ?? Clutter.AnimationMode.EASE_OUT_QUAD)
                    : Clutter.AnimationMode.EASE_OUT_QUAD,
            });
        } catch (_e) {
            this._container.translation_x = 0;
            this._container.translation_y = 0;
            this._container.opacity = 255;
        }
    }
}
