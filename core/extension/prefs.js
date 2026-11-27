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

        dockGroup.add(this._createSpinRow({
            settings,
            key: 'dock-spacing',
            title: 'Spacing',
            subtitle: 'Spacing between dock items (0 - 24)',
            min: 0,
            max: 24,
            step: 1,
        }));

        dockGroup.add(this._createSpinRow({
            settings,
            key: 'dock-padding',
            title: 'Padding',
            subtitle: 'Inner dock padding (0 - 32)',
            min: 0,
            max: 32,
            step: 1,
        }));

        dockGroup.add(this._createSpinRow({
            settings,
            key: 'dock-edge-margin',
            title: 'Edge margin',
            subtitle: 'Distance from screen edge (0 - 48)',
            min: 0,
            max: 48,
            step: 1,
        }));

        dockGroup.add(this._createOpacityRow({
            settings,
            key: 'dock-magnification',
            title: 'Magnification',
            subtitle: 'Hover scale (1.00 - 1.80)',
        }));

        const posRow = new Adw.ComboRow({
            title: 'Position',
            subtitle: 'Dock screen edge',
        });
        const posModel = new Gtk.StringList();
        for (const label of ['bottom', 'left', 'right'])
            posModel.append(label);
        posRow.model = posModel;
        const curPos = settings.get_string('dock-position');
        const posIdx = ['bottom', 'left', 'right'].indexOf(curPos);
        posRow.selected = posIdx >= 0 ? posIdx : 0;
        posRow.connect('notify::selected', () => {
            const values = ['bottom', 'left', 'right'];
            settings.set_string('dock-position', values[posRow.selected] ?? 'bottom');
        });
        dockGroup.add(posRow);

        const indRow = new Adw.ActionRow({
            title: 'Running indicator',
            subtitle: 'Show running dot under apps',
        });
        const indSw = new Gtk.Switch({valign: Gtk.Align.CENTER, active: settings.get_boolean('dock-running-indicator')});
        indSw.connect('notify::active', () => settings.set_boolean('dock-running-indicator', indSw.active));
        indRow.add_suffix(indSw);
        indRow.activatable_widget = indSw;
        dockGroup.add(indRow);

        const modulesGroup = new Adw.PreferencesGroup({
            title: 'Modules',
            description: 'Enable or disable Golden Gate modules.',
        });
        page.add(modulesGroup);

        for (const mod of [
            {id: 'topbar', title: 'Topbar', subtitle: 'Golden Gate top bar styling and blur'},
            {id: 'dock', title: 'Dock', subtitle: 'Golden Gate dock with favorites and running apps'},
        ]) {
            modulesGroup.add(this._createModuleSwitch(settings, mod));
        }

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

    _createModuleSwitch(settings, mod) {
        const row = new Adw.ActionRow({title: mod.title, subtitle: mod.subtitle});
        const sw = new Gtk.Switch({valign: Gtk.Align.CENTER});
        const enabledIds = settings.get_strv('enabled-modules');
        const allKnown = ['topbar', 'dock'];
        const isEnabled = enabledIds.length === 0 || enabledIds.includes(mod.id);
        sw.active = isEnabled;
        sw.connect('notify::active', () => {
            let current = settings.get_strv('enabled-modules');
            if (current.length === 0)
                current = [...allKnown];
            const set = new Set(current);
            if (sw.active)
                set.add(mod.id);
            else
                set.delete(mod.id);
            const next = allKnown.filter(id => set.has(id));
            settings.set_strv('enabled-modules', next.length === allKnown.length ? [] : next);
        });
        row.add_suffix(sw);
        row.activatable_widget = sw;
        return row;
    }
}
