import { App, Editor, MarkdownView, Modal, Notice, Plugin, PluginSettingTab, Setting, moment } from 'obsidian';

import { prefixClippingPlugin } from 'editorExtension';

interface StraiterSettings {
	mySetting: string;
}

const DEFAULT_SETTINGS: StraiterSettings = {
	mySetting: 'default'
}

export default class Straiter extends Plugin {
	settings: StraiterSettings;

	async onload() {
		await this.loadSettings();
		this.registerEditorExtension([prefixClippingPlugin]);
	}

	onunload() {

	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}
