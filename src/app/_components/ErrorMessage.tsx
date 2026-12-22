import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleExclamation } from "@fortawesome/free-solid-svg-icons";

type Props = {
  message: string;
};

// エラーメッセージの表示
const ErrorMessage: React.FC<Props> = ({ message }) => {
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm whitespace-pre-line text-red-700"
    >
      <FontAwesomeIcon icon={faCircleExclamation} className="mt-0.5" />
      <span>{message}</span>
    </div>
  );
};

export default ErrorMessage;
