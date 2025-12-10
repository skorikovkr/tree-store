<template>
  <ag-grid-vue
    style="width: 100%; height: 100%"
    treeDataParentIdField="parent"
    :columnDefs="columnDefs"
    :autoGroupColumnDef="autoGroupColumnDef"
    :rowData="rows"
    :treeData="true"
    :groupDefaultExpanded="groupDefaultExpanded"
    :getRowId="getRowId"
  >
  </ag-grid-vue>
</template>

<script setup lang="ts">
import { AgGridVue } from "ag-grid-vue3";
import { type ColDef, type GetRowIdFunc } from "ag-grid-community";
import { ref } from "vue";
import TreeStore from "../stores/TreeStore";
import type { TreeItem } from "../stores/TreeStore";

const props = defineProps<{
  initialData: TreeItem[];
}>();

const tree = new TreeStore(props.initialData);
const rows = ref(tree.getAll());

const columnDefs = ref<ColDef[]>([
  { field: "id", headerName: "№ п\\п", width: 80, lockPosition: "left" },
  {
    field: "label",
    headerName: "Наименование",
    flex: 1,
  },
]);
const autoGroupColumnDef = ref<ColDef>({
  headerName: "Категория",
  minWidth: 280,
  cellRendererParams: {
    suppressCount: true,
  },
  valueFormatter: (v) => {
    if (tree.getChildren(v.data.id).length) return "Группа";
    return "Элемент";
  },
});
const groupDefaultExpanded = ref(-1);
const getRowId = ref<GetRowIdFunc>((params) => params.data.id);
</script>
