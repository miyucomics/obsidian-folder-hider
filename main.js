const { Plugin, PluginSettingTab, Setting } = require("obsidian");

const DEFAULT_SETTINGS = {
    hiddenFolders: "attachments, hidden"
};

module.exports = class FolderHiderPlugin extends Plugin {
    async onload() {
        this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());

        this.stylesheetInjector = document.createElement("style");
        this.stylesheetInjector.id = "hider-styles";
        document.head.appendChild(this.stylesheetInjector);

        this.updateStyles();
        this.addSettingTab(new SettingsTab(this.app, this));
    }

    onunload() {
        if (this.stylesheetInjector)
            this.stylesheetInjector.remove();
    }

    updateStyles() {
        if (!this.stylesheetInjector)
            return;

        const targetFolders = this.settings.hiddenFolders
            .split(",")
            .map(folder => folder.trim())
            .filter(folder => folder.length > 0);

        if (targetFolders.length === 0) {
            this.stylesheetInjector.textContent = "";
            return;
        }

        const targetSelector = targetFolders.map(folder => { return `.tree-item:has(.nav-folder-title[data-path="${folder}"])`; }).join(",\n");
        this.stylesheetInjector.textContent = `${targetSelector} {\n  display: none !important;\n}`;
    }
};

class SettingsTab extends PluginSettingTab {
    constructor(app, plugin) {
        super(app, plugin);
        this.plugin = plugin;
    }

    display() {
        const { containerEl } = this;
        containerEl.empty();

        new Setting(containerEl)
            .setName("Target folders")
            .setDesc("Separated by commas and case-sensitive.")
            .addText(text => text
                .setValue(this.plugin.settings.hiddenFolders)
                .onChange(async (value) => {
                    this.plugin.settings.hiddenFolders = value;
                    await this.plugin.saveData(this.plugin.settings);
                    this.plugin.updateStyles();
                }));
    }
}
