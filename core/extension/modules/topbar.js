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
            if (panel.get_effect('gg-topbar-blur'))
                return;

            const effect = new Shell.BlurEffect({
                brightness: 0.82,
                mode: Shell.BlurMode?.BACKGROUND ?? 0,
            });

            // GNOME versions differ: some use sigma, others radius.
            if ('sigma' in effect)
                effect.sigma = 30;
            if ('radius' in effect)
                effect.radius = 30;

            panel.add_effect_with_name('gg-topbar-blur', effect);
            this._blurEffect = effect;
            console.log('[Golden Gate GNOME] Topbar blur effect applied (sigma/radius=30)');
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
}
