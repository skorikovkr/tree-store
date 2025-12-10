<script setup lang="ts">
import { ref } from "vue";
import TreeGrid from "./components/TreeGrid.vue";

const data = ref([
  { id: 1, parent: null, label: "Root" },
  { id: 2, parent: 1, label: "Child 1" },
  { id: 3, parent: 1, label: "Child 2" },
  { id: 4, parent: 2, label: "Grandchild 1" },
  { id: 5, parent: 2, label: "Grandchild 2" },
  { id: 6, parent: 3, label: "Grandchild 3" },
]);
</script>

<template>
  <main class="container">
    <TreeGrid :initial-data="data"></TreeGrid>
  </main>
</template>

<style scoped>
.container {
  height: 90vh;
}
</style>
