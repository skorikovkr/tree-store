import { describe, it, expect, beforeEach } from "vitest";
import TreeStore from "../../stores/TreeStore";
import type { TreeItem } from "../../stores/TreeStore";

describe("TreeStore", () => {
  let treeStore: TreeStore;
  const mockItems: TreeItem[] = [
    { id: 1, parent: null, label: "Root" },
    { id: 2, parent: 1, label: "Child 1" },
    { id: 3, parent: 1, label: "Child 2" },
    { id: 4, parent: 2, label: "Grandchild 1" },
    { id: 5, parent: 2, label: "Grandchild 2" },
    { id: "string6", parent: 3, label: "Grandchild 3" },
  ];

  beforeEach(() => {
    treeStore = new TreeStore(mockItems);
  });

  describe("getAll()", () => {
    it("должен возвращать изначальный массив элементов", () => {
      const result = treeStore.getAll();

      expect(result).toEqual(mockItems);
      expect(result.length).toBe(6);
    });
  });

  describe("getItem()", () => {
    it("должен возвращать объект элемента по id", () => {
      const result = treeStore.getItem(2);

      expect(result).toEqual({ id: 2, parent: 1, label: "Child 1" });
    });

    it("должен возвращать undefined для несуществующего id", () => {
      const result = treeStore.getItem(999);

      expect(result).toBeUndefined();
    });

    it("должен работать со строковыми id", () => {
      const itemsWithStringIds: TreeItem[] = [
        { id: "root", parent: null, label: "Root" },
        { id: "child1", parent: "root", label: "Child" },
      ];
      const store = new TreeStore(itemsWithStringIds);

      expect(store.getItem("child1")).toEqual({
        id: "child1",
        parent: "root",
        label: "Child",
      });
    });
  });

  describe("getChildren()", () => {
    it("должен возвращать массив прямых дочерних элементов", () => {
      const result = treeStore.getChildren(1);

      expect(result).toEqual([
        { id: 2, parent: 1, label: "Child 1" },
        { id: 3, parent: 1, label: "Child 2" },
      ]);
    });

    it("должен возвращать пустой массив для элемента без детей", () => {
      const result = treeStore.getChildren(4);

      expect(result).toEqual([]);
    });

    it("должен возвращать пустой массив для несуществующего элемента", () => {
      const result = treeStore.getChildren(999);

      expect(result).toEqual([]);
    });
  });

  describe("getAllChildren()", () => {
    it("должен возвращать всех потомков элемента (включая глубоко вложенных)", () => {
      const result = treeStore.getAllChildren(1);

      expect(result).toEqual([
        { id: 3, parent: 1, label: "Child 2" },
        { id: "string6", parent: 3, label: "Grandchild 3" },
        { id: 2, parent: 1, label: "Child 1" },
        { id: 5, parent: 2, label: "Grandchild 2" },
        { id: 4, parent: 2, label: "Grandchild 1" },
      ]);
    });

    it("должен возвращать пустой массив для листового элемента", () => {
      const result = treeStore.getAllChildren(4);

      expect(result).toEqual([]);
    });

    it("должен возвращать только прямых потомков для элемента с одним уровнем детей", () => {
      const result = treeStore.getAllChildren(3);

      expect(result).toEqual([
        { id: "string6", parent: 3, label: "Grandchild 3" },
      ]);
    });
  });

  describe("getAllParents()", () => {
    it("должен возвращать цепочку родителей от элемента до корня (с правильным порядком)", () => {
      const result = treeStore.getAllParents(4);

      expect(result).toEqual([
        { id: 4, parent: 2, label: "Grandchild 1" },
        { id: 2, parent: 1, label: "Child 1" },
        { id: 1, parent: null, label: "Root" },
      ]);
    });

    it("должен возвращать только сам элемент для корневого элемента", () => {
      const result = treeStore.getAllParents(1);

      expect(result).toEqual([{ id: 1, parent: null, label: "Root" }]);
    });

    it("должен возвращать правильную цепочку для элемента с одним родителем", () => {
      const result = treeStore.getAllParents("string6");

      expect(result).toEqual([
        { id: "string6", parent: 3, label: "Grandchild 3" },
        { id: 3, parent: 1, label: "Child 2" },
        { id: 1, parent: null, label: "Root" },
      ]);
    });

    it("должен возвращать пустой массив для несуществующего элемента", () => {
      const result = treeStore.getAllParents(999);

      expect(result).toEqual([]);
    });
  });

  describe("addItem()", () => {
    it("должен добавлять новый элемент в структуру хранилища", () => {
      const newItem: TreeItem = { id: 7, parent: 2, label: "New Grandchild" };

      treeStore.addItem(newItem);

      expect(treeStore.getItem(7)).toEqual(newItem);
      expect(treeStore.getChildren(2)).toContainEqual(newItem);
      expect(treeStore.getAll()).toContainEqual(newItem);
    });

    it("должен добавлять корневой элемент", () => {
      const newItem: TreeItem = { id: 8, parent: null, label: "New Root" };

      treeStore.addItem(newItem);

      expect(treeStore.getItem(8)).toEqual(newItem);
      expect(treeStore.getAllParents(8)).toEqual([newItem]);
    });

    it("должен выбрасывать ошибку при добавлении элемента с существующим id", () => {
      const duplicateItem: TreeItem = {
        id: 1,
        parent: null,
        label: "Duplicate",
      };

      expect(() => treeStore.addItem(duplicateItem)).toThrowError(
        'Dublicated item with id "1"'
      );
    });

    it("должен выбрасывать ошибку при добавлении элемента с несуществующим родителем", () => {
      const itemWithInvalidParent: TreeItem = {
        id: 9,
        parent: 999,
        label: "Invalid",
      };

      expect(() => treeStore.addItem(itemWithInvalidParent)).toThrowError(
        'Parent with id "999" was not found'
      );
    });
  });

  describe("removeItem()", () => {
    it("должен удалять элемент и всех его потомков", () => {
      treeStore.removeItem(2);

      // Проверяем, что элемент и его потомки удалены
      expect(treeStore.getItem(2)).toBeUndefined();
      expect(treeStore.getItem(4)).toBeUndefined();
      expect(treeStore.getItem(5)).toBeUndefined();

      // Проверяем, что остальные элементы остались
      expect(treeStore.getItem(1)).toBeDefined();
      expect(treeStore.getItem(3)).toBeDefined();
      expect(treeStore.getItem("string6")).toBeDefined();

      // Проверяем, что удаленные элементы не входят в getAllChildren
      expect(treeStore.getAllChildren(1)).not.toContainEqual(
        expect.objectContaining({ id: 2 })
      );
    });

    it("должен удалять только один элемент если он без детей", () => {
      treeStore.removeItem(4);

      expect(treeStore.getItem(4)).toBeUndefined();
      expect(treeStore.getChildren(2)).toHaveLength(1); // Остался только элемент 5
      expect(treeStore.getItem(5)).toBeDefined();
    });

    it("должен выбрасывать ошибку при удалении несуществующего элемента", () => {
      expect(() => treeStore.removeItem(999)).toThrowError(
        'Element with id "999" was not found'
      );
    });

    it("должен корректно удалять корневой элемент со всеми потомками", () => {
      treeStore.removeItem(1);

      // Все элементы должны быть удалены
      expect(treeStore.getAll()).toHaveLength(0);
      expect(treeStore.getItem(1)).toBeUndefined();
    });
  });

  describe("updateItem()", () => {
    it("должен обновлять существующий элемент", () => {
      const updatedItem = { id: 2, label: "Updated Child 1" };

      treeStore.updateItem(updatedItem);

      expect(treeStore.getItem(2)).toEqual({
        id: 2,
        parent: 1,
        label: "Updated Child 1",
      });
    });

    it("должен обновлять родителя элемента", () => {
      const updatedItem = { id: 4, parent: 3 };

      treeStore.updateItem(updatedItem);

      const item = treeStore.getItem(4);
      expect(item?.parent).toBe(3);
      expect(treeStore.getChildren(2)).not.toContainEqual(
        expect.objectContaining({ id: 4 })
      );
      expect(treeStore.getChildren(3)).toContainEqual(
        expect.objectContaining({ id: 4 })
      );
    });

    it("должен выбрасывать ошибку при обновлении несуществующего элемента", () => {
      const nonExistentItem = { id: 999, label: "Non-existent" };

      expect(() => treeStore.updateItem(nonExistentItem)).toThrowError(
        'Element with id "999" not found'
      );
    });

    it("должен выбрасывать ошибку при обновлении родителя на несуществующий", () => {
      const updateWithInvalidParent = { id: 2, parent: 999 };

      expect(() => treeStore.updateItem(updateWithInvalidParent)).toThrowError(
        "Parent element with id 999 not found"
      );
    });

    it("должен выбрасывать ошибку при попытке сделать элемент родителем самого себя", () => {
      const selfParentUpdate = { id: 2, parent: 2 };

      expect(() => treeStore.updateItem(selfParentUpdate)).toThrowError(
        "Invalid parent id"
      );
    });

    it("должен позволять устанавливать parent в null для создания корневого элемента", () => {
      const updateToRoot = { id: 2, parent: null };

      treeStore.updateItem(updateToRoot);

      expect(treeStore.getItem(2)?.parent).toBeNull();
      expect(treeStore.getChildren(1)).not.toContainEqual(
        expect.objectContaining({ id: 2 })
      );
    });
  });

  describe("интеграционные тесты", () => {
    it("должен корректно работать после последовательных операций", () => {
      // Изначальное состояние
      expect(treeStore.getAll()).toHaveLength(6);

      // Добавляем элемент
      treeStore.addItem({ id: 7, parent: 3, label: "New Child" });
      expect(treeStore.getAll()).toHaveLength(7);
      expect(treeStore.getChildren(3)).toHaveLength(2);

      // Обновляем элемент
      treeStore.updateItem({ id: 7, label: "Updated New Child" });
      expect(treeStore.getItem(7)?.label).toBe("Updated New Child");

      // Удаляем элемент
      treeStore.removeItem(2);
      expect(treeStore.getAll()).toHaveLength(4); // Удалили 3 элемента (2, 4, 5)

      // Проверяем целостность
      expect(treeStore.getAllChildren(1)).toHaveLength(3); // Остались 3 и его дети
    });

    it("должен работать со смешанными типами id", () => {
      const mixedItems: TreeItem[] = [
        { id: "root", parent: null, label: "Root" },
        { id: 2, parent: "root", label: "Child" },
        { id: "three", parent: 2, label: "Grandchild" },
      ];

      const store = new TreeStore(mixedItems);

      expect(store.getItem("root")).toBeDefined();
      expect(store.getItem(2)).toBeDefined();
      expect(store.getItem("three")).toBeDefined();
      expect(store.getChildren("root")).toContainEqual(
        expect.objectContaining({ id: 2 })
      );
    });
  });
});
