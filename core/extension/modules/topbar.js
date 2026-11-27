import * as Main from 'resource:///org/gnome/shell/ui/main.js';

export class GGTopbarModule {
    constructor(logger) {
        this.id = 'topbar';
        this.name = 'GG Topbar';
        this._logger = logger;
        this._enabled = false;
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
        this._enabled = true;
        this._logger?.info('Topbar module enabled');
    }

    disable() {
        if (!this._enabled)
            return;

        const panel = Main.panel;
        if (panel)
            panel.remove_style_class_name('gg-topbar');

        this._enabled = false;
        this._logger?.info('Topbar module disabled');
    }
}
