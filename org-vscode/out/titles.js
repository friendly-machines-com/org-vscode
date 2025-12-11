"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vscode = require("vscode");
const path = require("path");
const fs = require("fs");
const os = require("os");
module.exports = function () {
    let config = vscode.workspace.getConfiguration("Org-vscode");
    let folderPath = config.get("folderPath");
    let titles = [];
    let listObject = {};

    const dir = setMainDir();
    let items;
    try {
        items = fs.readdirSync(dir);
    } catch (err) {
        vscode.window.showErrorMessage("Failed to read directory: " + dir);
        return;
    }

    for (let i = 0; i < items.length; i++) {
        if (items[i].endsWith(".org") && !items[i].startsWith(".")) {
            const fullPath = path.join(dir, items[i]);
            let fileText;
            try {
                fileText = fs.readFileSync(fullPath, "utf8");
            } catch (err) {
                continue;
            }
            const match = fileText.match(/^\#\+TITLE:\s*(.*)$/mi);
            if (match) {
                const title = match[1].trim();
                if (title && !listObject[title]) {
                    titles.push(title);
                    listObject[title] = fullPath;
                }
            }
        }
    }

    vscode.window.showQuickPick(titles.sort()).then((title) => {
        if (title && listObject[title]) {
            vscode.workspace.openTextDocument(vscode.Uri.file(listObject[title])).then(doc => {
                vscode.window.showTextDocument(doc, vscode.ViewColumn.Beside, true);
            });
        }
    });

    function setMainDir() {
        if (folderPath === "") {
            return path.join(os.homedir(), "VSOrgFiles");
        }
        return folderPath;
    }
};
//# sourceMappingURL=titles.js.map