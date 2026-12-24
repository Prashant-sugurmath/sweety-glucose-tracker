import { LoaderCircle } from "lucide-react";

function Loader({ message = "Loading..." }) {
    return (
        <div className="loader-container" role="status">
            <LoaderCircle
                className="spinner"
                size={32}
                aria-hidden="true"
            />

            <p>{message}</p>
        </div>
    );
}

export default Loader;