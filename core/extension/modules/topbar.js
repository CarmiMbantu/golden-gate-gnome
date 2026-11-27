import Shell from 'gi://Shell';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

export class GGTopbarModule {
    constructor(core) {
        this.id = 'topbar';
        this.name = 'GG Topbar';
        this._core = core;
        this._logger = core?.logger ?? null;
        this._enabled = false;
        this._blurEffect = null;
        this._settingsIds = [];
    }

    enable() {
        if (this._enabled)
            return;

        const panel = Main.panel;
        if (!panel) {
            this._logger?.warn('Topbar module: Main.panel not found');
            return;
        }

        panel.add_style_class_name('gg-topbar');
        this._applyBlur(panel);
        this._applyDynamicStyles(panel);
        this._connectSettings();
        this._enabled = true;
        this._logger?.info('Topbar module enabled');
    }

    disable() {
        if (!this._enabled)
            return;

        const panel = Main.panel;
        this._disconnectSettings();
        if (panel) {
            this._removeBlur(panel);
            this._clearDynamicStyles(panel);
            panel.remove_style_class_name('gg-topbar');
        }

        this._enabled = false;
        this._logger?.info('Topbar module disabled');
    }

    _settings() {
        return this._core?._settings ?? null;
    }

    _connectSettings() {
        const settings = this._settings();
        if (!settings)
            return;
        for (const key of ['topbar-blur-sigma', 'topbar-opacity', 'topbar-button-radius', 'topbar-brightness']) {
            const id = settings.connect(`changed::${key}`, () => this._onSettingsChanged());
            this._settingsIds.push(id);
        }
    }

    _disconnectSettings() {
        const settings = this._settings();
        if (settings) {
            for (const id of this._settingsIds)
                settings.disconnect(id);
        }
        this._settingsIds = [];
    }

    _onSettingsChanged() {
        const panel = Main.panel;
        if (!panel || !this._enabled)
            return;
        this._applyBlur(panel);
        this._applyDynamicStyles(panel);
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

    _applyBlur(panel) {
        try {
            const sigma = this._getInt('topbar-blur-sigma', 30);
            if (sigma <= 0) {
                this._removeBlur(panel);
                return;
            }
            const brightness = this._getDouble('topbar-brightness', 0.82);
            let effect = panel.get_effect('gg-topbar-blur');
            if (!effect) {
                effect = new Shell.BlurEffect({
                    brightness,
                    mode: Shell.BlurMode?.BACKGROUND ?? 0,
                });
                panel.add_effect_with_name('gg-topbar-blur', effect);
            }
            effect.brightness = brightness;
            if ('sigma' in effect)
                effect.sigma = sigma;
            if ('radius' in effect)
                effect.radius = sigma;
            this._blurEffect = effect;
        } catch (error) {
            this._blurEffect = null;
            console.warn(`[Golden Gate GNOME] Topbar blur unavailable, CSS fallback: ${error}`);
        }
    }

    _removeBlur(panel) {
        try {
            if (panel.get_effect('gg-topbar-blur'))
                panel.remove_effect_by_name('gg-topbar-blur');
        } catch (error) {
            console.warn(`[Golden Gate GNOME] Topbar blur cleanup failed: ${error}`);
        } finally {
            this._blurEffect = null;
        }
    }

    _applyDynamicStyles(panel) {
        const opacity = Math.max(0, Math.min(1, this._getDouble('topbar-opacity', 0.30)));
        const startOpacity = Math.max(0, Math.min(1, opacity + 0.08));
        const endOpacity = Math.max(0, Math.min(1, opacity - 0.04));
        panel.set_style(
            `background-gradient-direction: vertical; ` +
            `background-gradient-start: rgba(92,80,66,${startOpacity.toFixed(2)}); ` +
            `background-gradient-end: rgba(34,29,25,${endOpacity.toFixed(2)});`
        );

        const radius = Math.max(0, Math.min(20, this._getInt('topbar-button-radius', 10)));
        this._applyButtonRadius(panel, radius);
    }

    _applyButtonRadius(panel, radius) {
        const boxes = [panel._leftBox, panel._centerBox, panel._rightBox].filter(Boolean);
        for (const box of boxes) {
            for (const child of box.get_children?.() ?? []) {
                try {
                    if (child.has_style_class_name?.('panel-button'))
                        child.set_style(`border-radius: ${radius}px;`);
                } catch (_e) {
                    // ignore individual child styling failures
                }
            }
        }
    }

    _clearDynamicStyles(panel) {
        try {
            panel.set_style(null);
        } catch (_e) {}
        const boxes = [panel._leftBox, panel._centerBox, panel._rightBox].filter(Boolean);
        for (const box of boxes) {
            for (const child of box.get_children?.() ?? []) {
                try {
                    if (child.has_style_class_name?.('panel-button'))
                        child.set_style(null);
                } catch (_e) {}
            }
        }
    }
}
