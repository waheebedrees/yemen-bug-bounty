 

interface LoadingSpinnerProps {
    message?: string;
}


export default function LoadingSpinner({ message }: LoadingSpinnerProps) {
    return (
              <div className="min-h-screen bg-black flex items-center justify-center">
                <div className="text-center flex flex-col items-center justify-center">
                    <div className="w-16 h-16 border-2 border-red-500 border-t-transparent rounded-full animate-spin mb-4 mx-auto"></div>
                    <div className="text-red-400 font-mono text-sm tracking-wider">
                        <span className="animate-pulse">{message}</span>
                    </div>
                </div>
          </div>
    );
  }

  