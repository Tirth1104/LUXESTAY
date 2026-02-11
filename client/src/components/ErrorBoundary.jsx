import React from 'react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        this.setState({ error: error, errorInfo: errorInfo });
        console.error("Uncaught error:", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen bg-black text-white p-8 flex flex-col items-center justify-center">
                    <h1 className="text-3xl text-red-500 font-bold mb-4">Something went wrong.</h1>
                    <div className="bg-gray-800 p-4 rounded-lg text-left max-w-3xl overflow-auto w-full">
                        <h2 className="text-xl font-bold mb-2">Error:</h2>
                        <pre className="text-red-300 whitespace-pre-wrap">{this.state.error && this.state.error.toString()}</pre>
                        <h2 className="text-xl font-bold mt-4 mb-2">Stack:</h2>
                        <pre className="text-gray-400 text-xs whitespace-pre-wrap">
                            {this.state.errorInfo && this.state.errorInfo.componentStack}
                        </pre>
                    </div>
                    <button
                        onClick={() => window.location.href = '/'}
                        className="mt-8 px-6 py-3 bg-primary text-white rounded-full font-bold hover:bg-opacity-80"
                    >
                        Return Home
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
