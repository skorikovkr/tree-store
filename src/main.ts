import { createApp } from "vue";
import App from "./App.vue";
import { ClientSideRowModelModule, ModuleRegistry } from "ag-grid-community";
import { TreeDataModule } from "ag-grid-enterprise";

ModuleRegistry.registerModules([ClientSideRowModelModule, TreeDataModule]);

createApp(App).mount("#app");
