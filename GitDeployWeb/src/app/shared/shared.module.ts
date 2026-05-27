import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { FlexLayoutModule } from '@angular/flex-layout';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { CustomMaterialModule } from '../custom-material/custom-material.module';
import { LimitToPipe } from './pipes/limit-to.pipe';
import { ContentPlaceholderAnimationComponent } from './content-placeholder-animation/content-placeholder-animation.component';
import { LocalDatePipe } from './pipes/local-date.pipe';
import { YesNoPipe } from './pipes/yes-no.pipe';
import { LayoutComponent } from './layout/layout.component';
import { ComponentsModule } from './components/components.module';
import { DialogModule } from './dialog/dialog.module';
import { FilterPipe } from './pipes/filter.pipe';
import { DateformatPipe } from './pipes/dateformat.pipe';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { InputTextModule } from 'primeng/inputtext';
import { TreeModule } from 'primeng/tree';
import { SidebarModule } from 'primeng/sidebar';
import { PanelMenuModule } from 'primeng/panelmenu';
import { TabViewModule } from 'primeng/tabview';
import { DragDropModule } from 'primeng/dragdrop';
import { TreeTableModule } from 'primeng/treetable';
import { ContextMenuModule } from 'primeng/contextmenu';
import { MultiSelectModule } from 'primeng/multiselect';
import { SplitterModule } from 'primeng/splitter';
import { FileNamePipe } from './pipes/file-name.pipe';
import { DialogModule  as PrimeDialogModule } from 'primeng/dialog';
import { BlockUIModule } from 'primeng/blockui';
import { ProgressBarModule } from 'primeng/progressbar';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { MonacoEditorModule } from 'ngx-monaco-editor-v2';
import { CardModule } from 'primeng/card';
import { DropdownModule } from 'primeng/dropdown';
import { ToggleButtonModule } from 'primeng/togglebutton';



const modules = [
    ContentPlaceholderAnimationComponent,
    LimitToPipe,
    LocalDatePipe,
    YesNoPipe,
    LayoutComponent,
    FilterPipe,
    DateformatPipe ,
    FileNamePipe
]

@NgModule({
    imports: [
        RouterModule,
        CustomMaterialModule,
        AutoCompleteModule,
        FormsModule,    
        ReactiveFormsModule,
        FlexLayoutModule,
        DialogModule ,
        TableModule,
        ButtonModule,
        CalendarModule,
        ComponentsModule,
        InputTextModule ,
        TreeModule ,
         DragDropModule,
         TreeTableModule ,
        SidebarModule  ,
        PanelMenuModule ,
        TabViewModule ,
        ContextMenuModule ,
        MultiSelectModule ,
        SplitterModule ,
        PrimeDialogModule,
        BlockUIModule ,
        ProgressBarModule,
        ConfirmDialogModule ,
        ToastModule,
        MonacoEditorModule,
        CardModule ,
        DropdownModule ,
        ToggleButtonModule ,
       
        
    ],
    declarations: [
        ...modules,
        // [LayoutComponent]
    ],
    exports: [
        ...modules,
        AutoCompleteModule,
        FormsModule,
        ReactiveFormsModule,
        FlexLayoutModule,
        CustomMaterialModule,
        ComponentsModule ,
        TableModule,
        ButtonModule,
        CalendarModule,
        InputTextModule ,
        TreeModule ,
        DragDropModule,
        TreeTableModule ,
        SidebarModule  ,
         PanelMenuModule ,
         TabViewModule,
         ContextMenuModule ,
         MultiSelectModule ,
         SplitterModule ,
         PrimeDialogModule ,
         BlockUIModule ,
         ProgressBarModule,
        ConfirmDialogModule ,
        ToastModule,        
        MonacoEditorModule,
        CardModule ,
        DropdownModule,
        ToggleButtonModule ,
    ]  
})
export class SharedModule { }
