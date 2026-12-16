import { spawn } from 'child_process';
import { window, workspace } from 'vscode';
import { getOutputChannel, writeToChannel } from '../Code/Output';

function launchPreview(args: string[], channelName: string): void {
    const activeFolder = window.activeTextEditor && workspace.getWorkspaceFolder(window.activeTextEditor.document.uri);
    const folder = activeFolder || (workspace.workspaceFolders?.length === 1 ? workspace.workspaceFolders[0] : undefined);
    if (!folder) {
        window.showErrorMessage('Open a file in a Fuse workspace folder before starting preview.');
        return;
    }

    const output = getOutputChannel(channelName);
    const preview = spawn('fuse', args, { detached: true, cwd: folder.uri.fsPath });
    preview.stdout?.on('data', data => writeToChannel(data, output));
    preview.stderr?.on('data', data => writeToChannel(data, output));
    preview.on('error', error => window.showErrorMessage(`Fuse preview failed: ${error.message}`));
}

export function fuseLocalPreview(): void {
    launchPreview(['preview'], 'Fuse: Local preview');
}

export function fuseAndroidPreview(): void {
    launchPreview(['preview', '.', '-tandroid', '-r'], 'Fuse: Android preview');
}

export function fuseiOSPreview(): void {
    launchPreview(['preview', '.', '-tios', '-r'], 'Fuse: iOS preview');
}

export function fuseLocalDebug(): void {
    launchPreview(['preview', '.', '-DDEBUG_V8'], 'Fuse: Local debug');
}
