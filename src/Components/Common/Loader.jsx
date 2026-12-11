
import { LoaderCircle } from "lucide-react";

const Loader = () => {
  return (
    <div className="flex justify-center items-center min-h-40">
      <div className="flex flex-col items-center gap-3">

        <LoaderCircle
          size={40}
          className="animate-spin text-blue-600"
        />

        <p className="text-gray-500 text-sm font-medium">
          Loading, please wait...
        </p>

      </div>
    </div>
  );
};

export default Loader;
