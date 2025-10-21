
// src/components/LoginScreen.tsx
import { ConnectButton } from '@mysten/dapp-kit';
import '../styles/LoginScreen.css'; // Importa nosso CSS

export function LoginScreen() {
    return (
        <div className="login-container">
            <div className="portal-button">
                <ConnectButton />
            </div>
        </div>
    );
}
