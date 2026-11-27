import GObject from 'gi://GObject';
import St from 'gi://St';
import Clutter from 'gi://Clutter';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';

import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';

const VERSION = '0.2.0';
const EXTENSION_NAME = 'Golden Gate GNOME';

/**
 * GGCore owns the shared runtime state for the Golden Gate GNOME foundation.
 * It is intentionally small: it proves the extension lifecycle, creates the
 * top bar indicator, and provides a clean place to attach future modules.
 */
export class GGCore {
    constructor(extension) {
        this._extension = extension;
        this._indicator = null;
        this._settingsChangedId = null;
        this._statusLabel = null;
        this._sessionLabel = null;
    }

    enable() {
        if (this._indicator)
            return;

        this._indicator = new GGIndicator(this._extension);
        Main.panel.addToStatusArea(this._extension.uuid, this._indicator);

        this._log('enabled');
    }

    disable() {
        if (this._settingsChangedId) {
            // Reserved for future GSettings wiring.
            this._settingsChangedId = null;
        }

        if (this._indicator) {
            this._indicator.destroy();
            this._indicator = null;
        }

        this._statusLabel = null;
        this._sessionLabel = null;
        this._log('disabled');
    }

    _log(message) {
        console.log(`[${EXTENSION_NAME}] ${message}`);
    }
}

const GGIndicator = GObject.registerClass(
class GGIndicator extends PanelMenu.Button {
    _init(extension) {
        super._init(0.0, EXTENSION_NAME, false);
        this._extension = extension;
        this._signals = [];

        this.add_style_class_name('gg-indicator');

        const box = new St.BoxLayout({
            style_class: 'panel-status-menu-box gg-indicator-box',
        });

        const icon = new St.Icon({
            icon_name: 'emblem-favorite-symbolic',
            style_class: 'system-status-icon gg-indicator-icon',
        });

        const label = new St.Label({
            text: 'GG',
            y_align: Clutter.ActorAlign.CENTER,
            style_class: 'gg-indicator-label',
        });

        box.add_child(icon);
        box.add_child(label);
        this.add_child(box);

        this._buildMenu();
    }

    _buildMenu() {
        const header = new PopupMenu.PopupMenuItem(EXTENSION_NAME, {
            reactive: false,
            can_focus: false,
        });
        header.label.add_style_class_name('gg-menu-header');
        this.menu.addMenuItem(header);

        const versionItem = new PopupMenu.PopupMenuItem(`Version: ${VERSION}`, {
            reactive: false,
            can_focus: false,
        });
        this.menu.addMenuItem(versionItem);

        const statusItem = new PopupMenu.PopupMenuItem('Status: active', {
            reactive: false,
            can_focus: false,
        });
        statusItem.label.add_style_class_name('gg-menu-status');
        this.menu.addMenuItem(statusItem);

        this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());

        const sessionType = GLib.getenv('XDG_SESSION_TYPE') ?? 'unknown';
        const shellVersion = Main?.config?.PACKAGE_VERSION ?? 'unknown';
        this.menu.addMenuItem(new PopupMenu.PopupMenuItem(`GNOME Shell: ${shellVersion}`, {
            reactive: false,
            can_focus: false,
        }));
        this.menu.addMenuItem(new PopupMenu.PopupMenuItem(`Session: ${sessionType}`, {
            reactive: false,
            can_focus: false,
        }));

        this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());

        const aboutItem = new PopupMenu.PopupMenuItem('About Golden Gate GNOME');
        const aboutId = aboutItem.connect('activate', () => {
            this._showNotification(
                EXTENSION_NAME,
                `GG Core ${VERSION} is running on GNOME Shell ${shellVersion}.`
            );
        });
        this._signals.push({obj: aboutItem, id: aboutId});
        this.menu.addMenuItem(aboutItem);

        const disableHint = new PopupMenu.PopupMenuItem('Disable from Extensions app', {
            reactive: false,
            can_focus: false,
        });
        disableHint.label.add_style_class_name('gg-menu-hint');
        this.menu.addMenuItem(disableHint);
    }

    _showNotification(title, body) {
        try {
            Main.notify(title, body);
        } catch (error) {
            console.warn(`[${EXTENSION_NAME}] notification failed: ${error}`);
        }
    }

    destroy() {
        for (const signal of this._signals)
            signal.obj.disconnect(signal.id);
        this._signals = [];

        super.destroy();
    }
});
