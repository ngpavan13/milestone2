import ItemCard from "./ItemCard";

export default function ItemList({ items, onEdit, onDelete }) {
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {items.map((item) => (
        <ItemCard key={item.id} item={item} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </ul>
  );
}
