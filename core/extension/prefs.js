import Adw from 'gi://Adw';
import Gtk from 'gi://Gtk';

import {ExtensionPreferences} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

export default class GoldenGatePreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings();

        const topbarPage = this._page(window, 'Topbar', 'preferences-system-symbolic');
        const topbarGroup = this._group(topbarPage, 'Glass', 'Golden Gate top bar appearance.');
        topbarGroup.add(this._spin({settings, key: 'topbar-blur-sigma', title: 'Blur intensity',
            subtitle: 'Shell blur sigma/radius (0 - 100, 0 = no blur)', min: 0, max: 100}));
        topbarGroup.add(this._double({settings, key: 'topbar-opacity', title: 'Background opacity',
            subtitle: 'Topbar translucency (0.00 - 1.00)', min: 0, max: 1}));
        topbarGroup.add(this._double({settings, key: 'topbar-brightness', title: 'Blur brightness',
            subtitle: 'Blur brightness (0.00 - 1.00)', min: 0, max: 1}));
        topbarGroup.add(this._spin({settings, key: 'topbar-button-radius', title: 'Button radius',
            subtitle: 'Panel button corner radius (0 - 40)', min: 0, max: 40}));

        const dockPage = this._page(window, 'Dock', 'dock-symbolic');

        const layoutGroup = this._group(dockPage, 'Layout', 'Position and spacing of the Golden Gate dock.');
        layoutGroup.add(this._combo({
            settings,
            key: 'dock-position',
            title: 'Position',
            subtitle: 'Screen edge hosting the dock',
            values: ['bottom', 'left', 'right'],
        }));
        layoutGroup.add(this._spin({settings, key: 'dock-edge-margin', title: 'Edge margin',
            subtitle: 'Distance from screen edge (0 = flush)', min: 0, max: 120}));
        layoutGroup.add(this._spin({settings, key: 'dock-padding', title: 'Padding',
            subtitle: 'Inner dock padding (0 - 64)', min: 0, max: 64}));
        layoutGroup.add(this._spin({settings, key: 'dock-spacing', title: 'Spacing',
            subtitle: 'Spacing between items (0 - 48)', min: 0, max: 48}));
        layoutGroup.add(this._spin({settings, key: 'dock-icon-size', title: 'Icon size',
            subtitle: 'Application icon size (20 - 96)', min: 20, max: 96}));

        const appearanceGroup = this._group(dockPage, 'Appearance', 'Dock glass styling.');
        appearanceGroup.add(this._double({settings, key: 'dock-opacity', title: 'Background opacity',
            subtitle: 'Dock translucency (0.00 - 1.00)', min: 0, max: 1}));
        appearanceGroup.add(this._spin({settings, key: 'dock-radius', title: 'Dock radius',
            subtitle: 'Container corner radius (0 - 64)', min: 0, max: 64}));
        appearanceGroup.add(this._spin({settings, key: 'dock-blur-sigma', title: 'Blur intensity',
            subtitle: 'Shell blur sigma/radius (0 - 100, 0 = no blur)', min: 0, max: 100}));
        appearanceGroup.add(this._double({settings, key: 'dock-brightness', title: 'Blur brightness',
            subtitle: 'Blur brightness (0.00 - 1.00)', min: 0, max: 1}));
        appearanceGroup.add(this._switch({settings, key: 'dock-running-indicator',
            title: 'Running indicator', subtitle: 'Show an indicator under running apps'}));
        appearanceGroup.add(this._combo({
            settings,
            key: 'dock-indicator-style',
            title: 'Indicator style',
            subtitle: 'Shape of the running indicator (dots = one per window)',
            values: ['dot', 'dots', 'line', 'none'],
        }));

        const behaviorGroup = this._group(dockPage, 'Behavior', 'Dock interaction and integration.');
        behaviorGroup.add(this._double({settings, key: 'dock-magnification', title: 'Magnification',
            subtitle: 'Hover scale (1.00 - 2.50)', min: 1, max: 2.5}));
        behaviorGroup.add(this._switch({settings, key: 'dock-launch-animation',
            title: 'Launch animation', subtitle: 'Bounce/wobble icon before the window appears'}));
        behaviorGroup.add(this._double({settings, key: 'dock-launch-scale',
            title: 'Launch peak scale', subtitle: 'Icon scale at the top of the bounce (1.00 - 2.00)',
            min: 1, max: 2}));
        behaviorGroup.add(this._double({settings, key: 'dock-launch-bounce', digits: 1, step: 0.5,
            title: 'Launch wobble angle', subtitle: 'Tilt in degrees during the bounce (0.0 - 15.0)',
            min: 0, max: 15}));
        behaviorGroup.add(this._spin({settings, key: 'dock-launch-duration',
            title: 'Launch duration', subtitle: 'Delay before activating the app (80 - 400 ms)',
            min: 80, max: 400}));
        behaviorGroup.add(this._switch({settings, key: 'dock-autohide',
            title: 'Autohide', subtitle: 'Hide the dock until the pointer nears its edge'}));
        behaviorGroup.add(this._double({settings, key: 'dock-autohide-speed', title: 'Autohide speed',
            subtitle: 'Relative speed (0.10 - 2.00)', min: 0.1, max: 2}));
        behaviorGroup.add(this._switch({settings, key: 'dock-dodge',
            title: 'Dodge', subtitle: 'Hide dock behind maximized windows'}));
        behaviorGroup.add(this._switch({settings, key: 'hide-native-dash',
            title: 'Hide native GNOME dash', subtitle: 'Hide the built-in dash while GG Dock is active'}));

        const modulesPage = this._page(window, 'Modules', 'preferences-system-symbolic');
        const modulesGroup = this._group(modulesPage, 'Modules', 'Enable or disable Golden Gate modules.');
        for (const mod of [
            {id: 'topbar', title: 'Topbar', subtitle: 'Golden Gate top bar styling and blur'},
            {id: 'dock', title: 'Dock', subtitle: 'Golden Gate dock with favorites and running apps'},
        ])
            modulesGroup.add(this._moduleSwitch(settings, mod));

        const animPage = this._page(window, 'Animations', 'preferences-desktop-remote-desktop-symbolic');
        const animGroup = this._group(animPage, 'Profile', 'Choose how Golden Gate animates interface elements.');
        animGroup.add(this._combo({
            settings,
            key: 'animation-profile',
            title: 'Animation profile',
            subtitle: 'None, subtle, or dynamic (call-like bounce feel)',
            values: ['none', 'subtle', 'dynamic'],
        }));

        const aboutPage = this._page(window, 'About', 'help-about-symbolic');
        const infoGroup = this._group(aboutPage, 'Golden Gate GNOME', 'GNOME-native Golden Gate experience.');
        infoGroup.add(new Adw.ActionRow({
            title: 'Golden Gate GNOME',
            subtitle: 'Settings apply live to the active modules.',
        }));
    }

    _page(window, title, icon) {
        const page = new Adw.PreferencesPage({title, icon_name: icon});
        window.add(page);
        return page;
    }

    _group(page, title, description) {
        const group = new Adw.PreferencesGroup({title, description});
        page.add(group);
        return group;
    }

    _spin({settings, key, title, subtitle, min, max, step = 1}) {
        const row = new Adw.ActionRow({title, subtitle});
        const adjustment = new Gtk.Adjustment({
            lower: min,
            upper: max,
            step_increment: step,
            page_increment: step * 5,
            value: settings.get_int(key),
        });
        const spin = new Gtk.SpinButton({adjustment, valign: Gtk.Align.CENTER, numeric: true});
        spin.connect('value-changed', () => settings.set_int(key, spin.get_value_as_int()));
        row.add_suffix(spin);
        row.activatable_widget = spin;
        return row;
    }

    _double({settings, key, title, subtitle, min, max, digits = 2, step = 0.01}) {
        const row = new Adw.ActionRow({title, subtitle});
        const adjustment = new Gtk.Adjustment({
            lower: min,
            upper: max,
            step_increment: step,
            page_increment: step * 5,
            value: settings.get_double(key),
        });
        const spin = new Gtk.SpinButton({
            adjustment,
            digits,
            valign: Gtk.Align.CENTER,
            numeric: true,
        });
        spin.connect('value-changed', () => settings.set_double(key, spin.get_value()));
        row.add_suffix(spin);
        row.activatable_widget = spin;
        return row;
    }

    _switch({settings, key, title, subtitle}) {
        const row = new Adw.ActionRow({title, subtitle});
        const sw = new Gtk.Switch({valign: Gtk.Align.CENTER, active: settings.get_boolean(key)});
        sw.connect('notify::active', () => settings.set_boolean(key, sw.active));
        row.add_suffix(sw);
        row.activatable_widget = sw;
        return row;
    }

    _combo({settings, key, title, subtitle, values}) {
        const row = new Adw.ComboRow({title, subtitle});
        const model = new Gtk.StringList();
        for (const label of values)
            model.append(label);
        row.model = model;
        const current = settings.get_string(key);
        const idx = values.indexOf(current);
        row.selected = idx >= 0 ? idx : 0;
        row.connect('notify::selected', () => {
            settings.set_string(key, values[row.selected] ?? values[0]);
        });
        return row;
    }

    _moduleSwitch(settings, mod) {
        const row = new Adw.ActionRow({title: mod.title, subtitle: mod.subtitle});
        const sw = new Gtk.Switch({valign: Gtk.Align.CENTER});
        const enabledIds = settings.get_strv('enabled-modules');
        const allKnown = ['topbar', 'dock'];
        sw.active = enabledIds.length === 0 || enabledIds.includes(mod.id);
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
