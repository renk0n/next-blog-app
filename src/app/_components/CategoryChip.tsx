import { cn } from "cn";

type Props = {
  name: string;
  className?: string;
};

// カテゴリ名を表示する小さなラベル
const CategoryChip: React.FC<Props> = ({ name, className }) => {
  return (
    <span
      className={cn(
        "inline-block rounded-full px-2.5 py-0.5",
        "bg-indigo-50 text-xs font-bold text-indigo-700",
        "ring-1 ring-indigo-200 ring-inset",
        className,
      )}
    >
      {name}
    </span>
  );
};

export default CategoryChip;
