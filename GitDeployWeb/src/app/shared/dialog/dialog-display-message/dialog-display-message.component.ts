import { Component, ElementRef, Inject, OnInit, ViewChild } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import * as monaco from 'monaco-editor';

@Component({
  selector: 'app-dialog-display-message',
  templateUrl: './dialog-display-message.component.html',
  styleUrls: ['./dialog-display-message.component.scss']
})
export class DiaLogDisplayMessageComponent implements OnInit {

  @ViewChild('dialogElem') dialogElem: ElementRef;

  diffEditor!: monaco.editor.IStandaloneDiffEditor;
  currentDiffIndex = 0;
  totalDiffs = 0;

  title: string = 'Details'

  showLinesNumbers = 0;


  // สำหรับ Editor ปกติ
  editorOptions = { theme: 'vs-dark', language: 'typescript' };
  code: string = 'const message = "Hello World";';

  // สำหรับ Diff Editor
  // diffOptions = {
  //   theme: 'vs-dark', readOnly: true, 
  //   originalAriaLabel: 'Right side (original)',
  //   modifiedAriaLabel: 'Left side (modified)',
  // };



  diffOptions: monaco.editor.IStandaloneDiffEditorConstructionOptions = {
    renderSideBySide: true,
    enableSplitViewResizing: true,
    // ignoreWhitespace: false,
    ignoreTrimWhitespace: true,
    renderIndicators: true,
    automaticLayout: true,
    theme: 'vs-dark',
    readOnly: true,

    minimap: {
      enabled: false
    }
  };


  //   diffOptions = {
  //   theme: 'vs-dark',
  //   automaticLayout: true,
  //   readOnly: true,
  //   renderSideBySide: true,
  //   wordWrap: 'on',
  //   // minimap: {
  //   //   enabled: false
  //   // }
  // };

  originalModel = {
    code: `SELECT * FROM customer`,
    language: 'sql'
  };

  modifiedModel = {
    code: `SELECT id,name FROM customer`,
    language: 'sql'
  };


  constructor(
    public dialogRef: MatDialogRef<DiaLogDisplayMessageComponent>
    , @Inject(MAT_DIALOG_DATA) public data: any) {
    console.log('Received data:', data);

  }

  onInit1(editor: monaco.editor.IStandaloneDiffEditor) {
    this.currentDiffIndex = -1
  }

  onInit(editor: monaco.editor.IStandaloneDiffEditor) {
    this.diffEditor = editor;
    setTimeout(() => {
      this.totalDiffs =
        this.diffEditor.getLineChanges()?.length || 0;

        this.currentDiffIndex = this.totalDiffs == 0 ? -1 : 0;

        // if (this.totalDiffs  < 0) {
        //   console.log('NO DIFF');
        //   this.currentDiffIndex = -1;
        // } else {
        //    console.log('FOUND DIFFS');
        //   this.currentDiffIndex = 0;
        // }
        const diffs = this.getDiffs();
        this.showLinesNumbers = diffs[0]?.modifiedStartLineNumber;
    }, 300);
  }


  private getDiffs() {

    const changes = this.diffEditor.getLineChanges() || [];

    this.totalDiffs = changes.length;

    return changes || [];
  }

  private goToDiff(diff: monaco.editor.ILineChange) {

    const editor = this.diffEditor.getModifiedEditor();

    const line = diff.modifiedStartLineNumber;

    editor.revealLineInCenter(line);

    editor.setPosition({
      lineNumber: line,
      column: 1
    });

    editor.focus();

    this.showLinesNumbers = line;

    console.log('GO TO LINE:', line);
  }



  prevDiff() {

    const diffs = this.getDiffs();

    if (!diffs.length) {
      console.log('NO DIFF');
      return;
    }

    this.currentDiffIndex--;

    if (this.currentDiffIndex < 0) {
      this.currentDiffIndex = diffs.length - 1;
    }

    this.goToDiff(diffs[this.currentDiffIndex]);
  }

  nextDiff() {

    const diffs = this.getDiffs();

    if (!diffs.length) {
      console.log('NO DIFF');
      return;
    }

    this.currentDiffIndex++;

    if (this.currentDiffIndex >= diffs.length) {
      this.currentDiffIndex = 0;
    }

    this.goToDiff(diffs[this.currentDiffIndex]);
  }



  ngOnInit(): void {
    //alert('Is Diff : ' + this.data.isDiff)

    if (this.data.isDiff == '1') {
      this.originalModel.code = this.data.desc2;
      this.modifiedModel.code = this.data.desc;
      this.title = this.data.text
    }

  }


  onDismiss(): void {
    this.dialogRef.close(false);
  }

  // onSave() {

  //   this.dialogRef.close(this.formData); // ส่งค่ากลับ
  // }

  onCancel() {
    this.dialogRef.close();
  }
}
