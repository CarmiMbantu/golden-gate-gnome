import Shell from 'gi://Shell';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

export class GGTopbarModule {
    constructor(logger) {
        this.id = 'topbar';
        this.name = 'GG Topbar';
        this._logger = logger;
        this._enabled = false;
        this._blurEffect = null;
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
        this._enabled = true;
        this._logger?.info('Topbar module enabled');
    }

    disable() {
        if (!this._enabled)
            return;

        const panel = Main.panel;
        if (panel) {
            this._removeBlur(panel);
            panel.remove_style_class_name('gg-topbar');
        }

        this._enabled = false;
        this._logger?.info('Topbar module disabled');
    }

    _applyBlur(panel) {
        try {
            if (this._blurEffect)
                return;
            // GNOME Shell background blur (best-effort). Falls back to CSS-only glass.
            this._blurEffect = new Shell.BlurEffect({
                mode: Shell.BlurMode.BACKGROUND,
                brightness: 0.82,
                sigma: 24,
            });
            panel.add_effect_with_name('gg-topbar-blur', this._blurEffect);
            this._logger?.info('Topbar blur effect applied');
        } catch (error) {
            this._blurEffect = null;
            this._logger?.warn(`Topbar blur unavailable, using CSS fallback: ${error}`);
        }
    }

    _removeBlur(panel) {
        try {
            if (panel.get_effect('gg-topbar-blur'))
                panel.remove_effect_by_name('gg-topbar-blur');
        } catch (error) {
            this._logger?.warn(`Topbar blur cleanup failed: ${error}`);
        } finally {
            this._blurEffect = null;
        }
    }
}
