import { AuthProvider } from "./contexts/AuthProvider";
import { MessageProvider } from "./contexts/MessageProvider";
import { Rotas } from "./routes";

export function App() {
  return (
    <AuthProvider>
      <MessageProvider>
        <Rotas />
      </MessageProvider>
    </AuthProvider>
  );
}
