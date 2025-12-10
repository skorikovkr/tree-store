export type TreeItem = {
  id: number | string;
  parent: number | string | null;
  label: string;
};

export default class TreeStore {
  private items: TreeItem[];
  private itemsMap: Map<number | string, TreeItem>;
  private children: Map<number | string, TreeItem[]>;

  constructor(items: TreeItem[]) {
    this.items = [...items];
    this.itemsMap = new Map();
    this.children = new Map();

    this.init();
  }

  private init(): void {
    this.itemsMap.clear();
    this.children.clear();

    for (const item of this.items) {
      this.itemsMap.set(item.id, item);

      if (item.parent !== null) {
        const parentId = item.parent;
        if (!this.children.has(parentId)) {
          this.children.set(parentId, []);
        }
        this.children.get(parentId)!.push(item);
      }
    }
  }

  getAll(): TreeItem[] {
    return this.items;
  }

  getItem(id: number | string): TreeItem | undefined {
    return this.itemsMap.get(id);
  }

  getChildren(id: number | string): TreeItem[] {
    return this.children.get(id) || [];
  }

  getAllChildren(id: number | string): TreeItem[] {
    const result: TreeItem[] = [];
    const stack: TreeItem[] = this.getChildren(id);

    while (stack.length > 0) {
      const current = stack.pop()!;
      result.push(current);

      const children = this.getChildren(current.id);
      stack.push(...children);
    }

    return result;
  }

  getAllParents(id: number | string): TreeItem[] {
    const result: TreeItem[] = [];
    let currentItem = this.getItem(id);

    if (currentItem) {
      result.push(currentItem);
    }

    while (currentItem && currentItem.parent !== null) {
      const parent = this.getItem(currentItem.parent);
      if (parent) {
        result.push(parent);
        currentItem = parent;
      } else {
        break;
      }
    }

    return result;
  }

  addItem(item: TreeItem): void {
    if (this.itemsMap.has(item.id)) {
      throw new Error(`Dublicated item with id "${item.id}"`);
    }

    if (item.parent !== null && !this.itemsMap.has(item.parent)) {
      throw new Error(`Parent with id "${item.parent}" was not found`);
    }

    this.items.push(item);

    this.itemsMap.set(item.id, item);

    if (item.parent !== null) {
      const parentId = item.parent;
      if (!this.children.has(parentId)) {
        this.children.set(parentId, []);
      }
      this.children.get(parentId)!.push(item);
    }
  }

  removeItem(id: number | string): void {
    const itemToRemove = this.getItem(id);
    if (!itemToRemove) {
      throw new Error(`Element with id "${id}" was not found`);
    }

    const allChildren = this.getAllChildren(id);

    const idsToRemove = new Set([id]);
    allChildren.forEach((child) => idsToRemove.add(child.id));

    if (itemToRemove.parent !== null) {
      let parentChildren = this.children.get(itemToRemove.parent);
      if (parentChildren) {
        parentChildren = parentChildren.filter((i) => i.id !== itemToRemove.id);
        this.children.set(itemToRemove.parent, parentChildren);
      }
    }

    this.items = this.items.filter((item) => !idsToRemove.has(item.id));

    idsToRemove.forEach((idToRemove) => {
      this.itemsMap.delete(idToRemove);
      this.children.delete(idToRemove);
    });
  }

  updateItem(
    updatedItem: Partial<Omit<TreeItem, "id">> & { id: number | string }
  ): void {
    const existingItem = this.getItem(updatedItem.id);
    if (!existingItem) {
      throw new Error(`Element with id "${updatedItem.id}" not found`);
    }

    if (updatedItem.parent !== undefined && updatedItem.parent !== null) {
      if (!this.itemsMap.has(updatedItem.parent)) {
        throw new Error(
          `Parent element with id ${updatedItem.parent} not found`
        );
      }

      if (updatedItem.parent === updatedItem.id) {
        throw new Error("Invalid parent id");
      }
    }

    const index = this.items.findIndex((item) => item.id === updatedItem.id);
    if (index > -1 && this.items[index]) {
      const oldItem = this.items[index];
      const newItem = {
        ...oldItem,
        ...updatedItem,
      };
      this.itemsMap.set(oldItem.id, newItem);
      if (oldItem.parent !== newItem.parent) {
        if (oldItem.parent !== null) {
          let oldParentChildren = this.children.get(oldItem.parent);
          if (oldParentChildren) {
            oldParentChildren = oldParentChildren.filter(
              (i) => i.id !== oldItem.id
            );
            this.children.set(oldItem.parent, oldParentChildren);
          }
        }
        if (newItem.parent !== null) {
          let newParentChildren = this.children.get(newItem.parent);
          if (!newParentChildren) {
            newParentChildren = [];
            this.children.set(newItem.parent, newParentChildren);
          }
          newParentChildren.push(newItem);
        }
      }
      this.items[index] = newItem;
    }
  }
}
