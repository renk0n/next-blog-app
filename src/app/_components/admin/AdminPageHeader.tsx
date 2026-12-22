type Props = {
  title: string;
  description?: string;
  action?: React.ReactNode;
};

// 管理画面の各ページの見出し (タイトル・説明・右側のボタン)
const AdminPageHeader: React.FC<Props> = ({ title, description, action }) => {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">{title}</h1>
        {description && (
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
};

export default AdminPageHeader;
