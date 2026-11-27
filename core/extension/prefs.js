import Adw from 'gi://Adw';
import Gtk from 'gi://Gtk';

import {ExtensionPreferences} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

export default class GoldenGatePreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings();

        const page = new Adw.PreferencesPage({
            title: 'Golden Gate',
            icon_name: 'preferences-system-symbolic',
        });
        window.add(page);

        const topbarGroup = new Adw.PreferencesGroup({
            title: 'Topbar',
            description: 'Adjust Golden Gate top bar appearance.',
        });
        page.add(topbarGroup);

        topbarGroup.add(this._createSpinRow({
            settings,
            key: 'topbar-blur-sigma',
            title: 'Blur intensity',
            subtitle: 'Shell blur sigma/radius (0 = no blur)',
            min: 0,
            max: 60,
            step: 1,
        }));

        topbarGroup.add(this._createSpinRow({
            settings,
            key: 'topbar-button-radius',
            title: 'Button radius',
            subtitle: 'Corner radius for panel buttons',
            min: 0,
            max: 20,
            step: 1,
        }));

        topbarGroup.add(this._createOpacityRow({
            settings,
            key: 'topbar-opacity',
            title: 'Background opacity',
            subtitle: 'Topbar background translucency (0.00 - 1.00)',
        }));

        topbarGroup.add(this._createOpacityRow({
            settings,
            key: 'topbar-brightness',
            title: 'Blur brightness',
            subtitle: 'Brightness of the blur effect (0.00 - 1.00)',
        }));

        const dockGroup = new Adw.PreferencesGroup({
            title: 'Dock',
            description: 'Adjust Golden Gate dock appearance.',
        });
        page.add(dockGroup);

        dockGroup.add(this._createSpinRow({
            settings,
            key: 'dock-blur-sigma',
            title: 'Blur intensity',
            subtitle: 'Shell blur sigma/radius for the dock (0 = no blur)',
            min: 0,
            max: 60,
            step: 1,
        }));

        dockGroup.add(this._createSpinRow({
            settings,
            key: 'dock-radius',
            title: 'Dock radius',
            subtitle: 'Corner radius for the dock container',
            min: 0,
            max: 40,
            step: 1,
        }));

        dockGroup.add(this._createOpacityRow({
            settings,
            key: 'dock-opacity',
            title: 'Background opacity',
            subtitle: 'Dock background translucency (0.00 - 1.00)',
        }));

        dockGroup.add(this._createOpacityRow({
            settings,
            key: 'dock-brightness',
            title: 'Blur brightness',
            subtitle: 'Brightness of the dock blur effect (0.00 - 1.00)',
        }));

        dockGroup.add(this._createSpinRow({
            settings,
            key: 'dock-icon-size',
            title: 'Icon size',
            subtitle: 'Dock application icon size (28 - 64)',
            min: 28,
            max: 64,
            step: 1,
        }));

        const animGroup = new Adw.PreferencesGroup({
            title: 'Animations',
            description: 'Choose how Golden Gate animates interface elements.',
        });
        page.add(animGroup);

        const animRow = new Adw.ComboRow({
            title: 'Animation profile',
            subtitle: 'None, subtle, or dynamic (call-like bounce feel)',
        });
        const animModel = new Gtk.StringList();
        for (const label of ['none', 'subtle', 'dynamic'])
            animModel.append(label);
        animRow.model = animModel;
        const current = settings.get_string('animation-profile');
        const idx = ['none', 'subtle', 'dynamic'].indexOf(current);
        animRow.selected = idx >= 0 ? idx : 2;
        animRow.connect('notify::selected', () => {
            const values = ['none', 'subtle', 'dynamic'];
            settings.set_string('animation-profile', values[animRow.selected] ?? 'dynamic');
        });
        animGroup.add(animRow);

        const infoGroup = new Adw.PreferencesGroup({
            title: 'About',
        });
        page.add(infoGroup);

        const infoRow = new Adw.ActionRow({
            title: 'Golden Gate GNOME',
            subtitle: 'Settings apply live to topbar and dock modules.',
        });
        infoGroup.add(infoRow);
    }

    _createSpinRow({settings, key, title, subtitle, min, max, step}) {
        const row = new Adw.ActionRow({title, subtitle});
        const adjustment = new Gtk.Adjustment({
            lower: min,
            upper: max,
            step_increment: step,
            page_increment: step * 5,
            value: settings.get_int(key),
        });
        const spin = new Gtk.SpinButton({
            adjustment,
            valign: Gtk.Align.CENTER,
            numeric: true,
        });
        spin.connect('value-changed', () => {
            settings.set_int(key, spin.get_value_as_int());
        });
        row.add_suffix(spin);
        row.activatable_widget = spin;
        return row;
    }

    _createOpacityRow({settings, key, title, subtitle}) {
        const row = new Adw.ActionRow({title, subtitle});
        const adjustment = new Gtk.Adjustment({
            lower: 0,
            upper: 1,
            step_increment: 0.01,
            page_increment: 0.05,
            value: settings.get_double(key),
        });
        const spin = new Gtk.SpinButton({
            adjustment,
            digits: 2,
            valign: Gtk.Align.CENTER,
            numeric: true,
        });
        spin.connect('value-changed', () => {
            settings.set_double(key, spin.get_value());
        });
        row.add_suffix(spin);
        row.activatable_widget = spin;
        return row;
    }
}
