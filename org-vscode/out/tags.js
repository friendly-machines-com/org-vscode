"use strict";

const vscode = require("vscode");
const path = require("path");
const fs = require("fs");
const os = require("os");

// Entry point - exposed as the command `extension.getTags`
module.exports = function () {
    let config = vscode.workspace.getConfiguration("Org-vscode");
    let folderPath = config.get("folderPath");

    let tagMap = {};  // Maps each tag to a list of {title, filePath}
    let tagList = []; // Unique tag names (uppercase) for QuickPick list

    readFiles(); // Begin file scan

    function readFiles() {
        const dir = setMainDir();
        let items;
        try {
            items = fs.readdirSync(dir);
        } catch (err) {
            vscode.window.showErrorMessage("Failed to read Org directory.");
            return;
        }

        items
          .filter(file => (file.endsWith(".org") || file.endsWith(".vsorg")) && !file.startsWith("."))
          .forEach(file => {
            const filePath = path.join(dir, file);
            let fileText;
            try {
                fileText = fs.readFileSync(filePath, "utf-8");
            } catch (err) {
                return;
            }

            // Get title
            const titleMatch = fileText.match(/^\#\+TITLE:\s*(.*)$/mi);
            const title = titleMatch ? titleMatch[1].trim() : file;

            // Look for #+TAGS: or #+FILETAGS:
            const match = fileText.match(/^\#\+(FILE)?TAGS:\s*(.*)$/mi);
            if (match) {
                const tagString = match[2];
                const rawTags = tagString
                  .split(/[:,]/)
                  .map(tag => tag.trim().toUpperCase())
                  .filter(Boolean);

                rawTags.forEach(tag => {
                    if (!tagList.includes(tag)) tagList.push(tag);
                    if (!tagMap[tag]) tagMap[tag] = [];
                    tagMap[tag].push({ title, filePath });
                });
            }
        });

        setQuickPick();
    }

    function setQuickPick() {
        vscode.window.showQuickPick(tagList.sort()).then(selectedTag => {
            if (selectedTag && tagMap[selectedTag]) {
                const items = tagMap[selectedTag].map(f => ({
                    label: f.title,
                    description: path.basename(f.filePath),
                    filePath: f.filePath
                }));
                vscode.window.showQuickPick(items).then(selected => {
                    if (selected) {
                        vscode.workspace.openTextDocument(vscode.Uri.file(selected.filePath)).then(doc => {
                            vscode.window.showTextDocument(doc, vscode.ViewColumn.Beside, true);
                        });
                    }
                });
            }
        });
    }

    function setMainDir() {
        if (!folderPath || folderPath.trim() === "") {
            return path.join(os.homedir(), "VSOrgFiles");
        }
        return folderPath;
    }
};
