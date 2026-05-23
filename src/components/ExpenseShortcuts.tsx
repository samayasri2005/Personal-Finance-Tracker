
import { useState } from "react";
import { Plus, Edit, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ExpenseShortcut, ExpenseCategory } from "@/types/financial";
import AddShortcutDialog from "./AddShortcutDialog";
import { useToast } from "@/hooks/use-toast";

interface ExpenseShortcutsProps {
  shortcuts: ExpenseShortcut[];
  categories: ExpenseCategory[];
  onAddShortcut: (shortcut: Omit<ExpenseShortcut, 'id' | 'createdAt'>) => void;
  onEditShortcut: (id: string, shortcut: Omit<ExpenseShortcut, 'id' | 'createdAt'>) => void;
  onDeleteShortcut: (id: string) => void;
  onUseShortcut: (shortcut: ExpenseShortcut) => void;
  onReorderShortcuts: (shortcuts: ExpenseShortcut[]) => void;
}

const ExpenseShortcuts = ({
  shortcuts,
  categories,
  onAddShortcut,
  onEditShortcut,
  onDeleteShortcut,
  onUseShortcut,
  onReorderShortcuts
}: ExpenseShortcutsProps) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingShortcut, setEditingShortcut] = useState<ExpenseShortcut | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const { toast } = useToast();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const handleUseShortcut = (shortcut: ExpenseShortcut) => {
    onUseShortcut(shortcut);
    toast({
      title: "Expense Added",
      description: `${shortcut.name} - ${formatCurrency(shortcut.amount)}`,
    });
  };

  const handleLongPress = (shortcut: ExpenseShortcut, e: React.MouseEvent) => {
    e.preventDefault();
    setEditingShortcut(shortcut);
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null) return;

    const newShortcuts = [...shortcuts];
    const draggedShortcut = newShortcuts[draggedIndex];
    newShortcuts.splice(draggedIndex, 1);
    newShortcuts.splice(dropIndex, 0, draggedShortcut);

    // Update positions
    const reorderedShortcuts = newShortcuts.map((shortcut, index) => ({
      ...shortcut,
      position: index
    }));

    onReorderShortcuts(reorderedShortcuts);
    setDraggedIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  if (shortcuts.length === 0 && !isAddDialogOpen) {
    return (
      <Card className="mb-4">
        <CardContent className="p-4 text-center">
          <p className="text-gray-600 mb-3">No shortcuts yet. Create your first one!</p>
          <Button
            onClick={() => setIsAddDialogOpen(true)}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Shortcut
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="mb-4">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-gray-800">Quick Add Shortcuts</h3>
            <div className="flex gap-2">
              <Button
                onClick={() => setIsAddDialogOpen(true)}
                size="sm"
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
              >
                <Plus className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsCollapsed(!isCollapsed)}
              >
                {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
              </Button>
            </div>
          </div>

          {!isCollapsed && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {shortcuts
                .sort((a, b) => a.position - b.position)
                .map((shortcut, index) => (
                  <div
                    key={shortcut.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, index)}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, index)}
                    onDragEnd={handleDragEnd}
                    className={`cursor-move ${draggedIndex === index ? 'opacity-50' : ''}`}
                  >
                    <Button
                      variant="outline"
                      className="w-full h-20 p-2 flex flex-col items-center justify-center gap-1 hover:scale-105 transition-all duration-200 hover:shadow-md"
                      onClick={() => handleUseShortcut(shortcut)}
                      onContextMenu={(e) => handleLongPress(shortcut, e)}
                      onMouseDown={(e) => {
                        const timer = setTimeout(() => handleLongPress(shortcut, e), 500);
                        const handleMouseUp = () => {
                          clearTimeout(timer);
                          document.removeEventListener('mouseup', handleMouseUp);
                        };
                        document.addEventListener('mouseup', handleMouseUp);
                      }}
                    >
                      <span className="text-xl">{shortcut.icon}</span>
                      <span className="text-xs font-medium text-center leading-tight">
                        {shortcut.name}
                      </span>
                      <span className="text-xs font-bold text-green-600">
                        {formatCurrency(shortcut.amount)}
                      </span>
                    </Button>
                  </div>
                ))}
            </div>
          )}
        </CardContent>
      </Card>

      <AddShortcutDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAddShortcut={onAddShortcut}
        categories={categories}
      />

      {editingShortcut && (
        <AddShortcutDialog
          open={true}
          onOpenChange={(open) => !open && setEditingShortcut(null)}
          onAddShortcut={(shortcutData) => {
            onEditShortcut(editingShortcut.id, shortcutData);
            setEditingShortcut(null);
          }}
          onDeleteShortcut={() => {
            onDeleteShortcut(editingShortcut.id);
            setEditingShortcut(null);
          }}
          categories={categories}
          editingShortcut={editingShortcut}
        />
      )}
    </>
  );
};

export default ExpenseShortcuts;
