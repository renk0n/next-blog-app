import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";

type Props = {
  message?: string;
};

// 読み込み中の表示
const Loading: React.FC<Props> = ({ message = "読み込み中..." }) => {
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2 py-12 text-slate-500"
    >
      <FontAwesomeIcon icon={faSpinner} className="animate-spin" />
      {message}
    </div>
  );
};

export default Loading;
