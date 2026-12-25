import { useEffect, useState } from "react";
import { checkBackendHealth } from "./services/api";
import "./App.css";

function App() {

    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        async function connectBackend() {

            try {

                const result = await checkBackendHealth();

                setMessage(result);

            } catch (err) {

                setError(err.message);

            } finally {

                setLoading(false);

            }
        }

        connectBackend();

    }, []);

    return (
        <div className="app">

            <h1>H2M LifeOS</h1>

            <p>Rooted in God. Disciplined in Growth. Established for Impact.</p>

            <div className="connection">

                <h2>Backend Connection</h2>

                {loading && <p>Connecting to Java backend...</p>}

                {!loading && message && (
                    <p className="success">
                        {message}
                    </p>
                )}

                {!loading && error && (
                    <p className="error">
                        Connection failed: {error}
                    </p>
                )}

            </div>

        </div>
    );
}

export default App;