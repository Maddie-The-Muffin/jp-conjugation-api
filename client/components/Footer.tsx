import { useState } from "react"

import Dialog from "../components/Dialog"

const aboutText = "Made by Madilyn Tavares"
const privacyText = "Privacy placeholder"

function Footer() {
    const [aboutOpen, setAboutOpen] = useState(false);
    const [privacyOpen, setPrivacyOpen] = useState(false);

    return (
        <>
            <footer className="bg-taupe-500">
                <button onClick={() => setAboutOpen(true)}>About</button>
                <button onClick={() => setPrivacyOpen(true)}>Privacy</button>
                <a 
                    href="https://www.maddietavares.dev/"
                    rel="noopener noreferrer"
                    target="_blank"
                >Created by Madilyn Tavares</a>
                <a
                    href="https://github.com/Maddie-The-Muffin/jp-conjugation-api"
                    rel="noopener noreferrer"
                    target="_blank"
                >GitHub</a>
            </footer>

            { aboutOpen && <Dialog onClose={() => setAboutOpen(false)} title="About" children={aboutText} /> }
            { privacyOpen && <Dialog onClose={() => setPrivacyOpen(false)} title="Privacy Policy" children={privacyText} /> }
        </>
    )
}

export default Footer;