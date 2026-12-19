
import { useState, useEffect } from "react";
import "./App.css";
const API_BASE_URL =
  import.meta.env.VITE_API_URL ??
  (import.meta.env.DEV ? "http://127.0.0.1:8000" : "");

function App() {
  const [mode, setMode] = useState("encrypt");
  const [message, setMessage] = useState("");
  const [wheelCount, setWheelCount] = useState(10);
  const [offset, setOffset] = useState(3);

  const [notice, setNotice] = useState("");
  const [result, setResult] = useState("");
  const [steps, setSteps] = useState([]);

  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // AUTOMATIC ANIMATION
  useEffect(() => {
    if (!isPlaying || steps.length === 0) return;

    const timer = setInterval(() => {
      setCurrentStep((previous) => {
        if (previous >= steps.length - 1) {
          setIsPlaying(false);
          return previous;
        }

        return previous + 1;
      });
    }, 1200);

    return () => clearInterval(timer);
  }, [isPlaying, steps.length]);

  // SCROLL TO A SECTION
  const scrollToSection = (sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  // ENCRYPTION AND DECRYPTION API
  const handleProcess = async () => {
    if (!message.trim()) {
      setNotice("Please enter a message first.");
      return;
    }

    if (!offset || offset < 1 || offset > 25) {
      setNotice("Offset must be between 1 and 25.");
      return;
    }

    setLoading(true);
    setNotice("");
    setResult("");
    setSteps([]);
    setCurrentStep(0);
    setIsPlaying(false);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/${mode}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: message,
            wheel_count: Number(wheelCount),
            offset: Number(offset),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : data.detail?.[0]?.msg || "Cipher request failed."
        );
      }

      setResult(data.result);
      setSteps(data.steps || []);
      setCurrentStep(0);

      if ((data.steps || []).length > 1) {
        setIsPlaying(true);
      }

      setNotice(
        mode === "encrypt"
          ? "Message encrypted successfully!"
          : "Message decrypted successfully!"
      );
    } catch (error) {
      setNotice(
        error.message === "Failed to fetch"
          ? "Backend connection failed. Please start the Python server."
          : error.message
      );
    } finally {
      setLoading(false);
    }
  };

  // CLEAR INPUT AND OUTPUT
  const clearText = () => {
    setMessage("");
    setResult("");
    setSteps([]);
    setCurrentStep(0);
    setIsPlaying(false);
    setNotice("");
  };

  // COPY RESULT
  const copyResult = async () => {
    try {
      await navigator.clipboard.writeText(result);
      setNotice("Result copied to clipboard!");
    } catch {
      setNotice("Unable to copy. Please copy manually.");
    }
  };

  // CHANGE MODE
  const changeMode = (newMode) => {
    setMode(newMode);
    setNotice("");
    setResult("");
    setSteps([]);
    setCurrentStep(0);
    setIsPlaying(false);
  };

  const activeStep = steps[currentStep];

  return (
    <div className="app">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">⌘</div>
          <div>
            <h2>CRYPT<span>LAB</span></h2>
            <small>INFORMATION SECURITY</small>
          </div>
        </div>

        <p className="menu-label">MAIN MENU</p>

        <button
          className="nav-item active"
          onClick={() => scrollToSection("dashboard-top")}
        >
          ◈ Dashboard
        </button>

        <button
          className="nav-item"
          onClick={() => {
            changeMode("encrypt");
            scrollToSection("workspace-section");
          }}
        >
          ◎ Encryption
        </button>

        <button
          className="nav-item"
          onClick={() => {
            changeMode("decrypt");
            scrollToSection("workspace-section");
          }}
        >
          ◉ Decryption
        </button>

        <button
          className="nav-item"
          onClick={() => scrollToSection("animation-section")}
        >
          ▤ Step Explanation
        </button>

        <p className="menu-label learning">LEARNING</p>

        <button
          className="nav-item"
          onClick={() => scrollToSection("history-section")}
        >
          ◷ Cipher History
        </button>

        <button
          className="nav-item"
          onClick={() => scrollToSection("how-it-works-section")}
        >
          ▣ How It Works
        </button>

        <div className="sidebar-bottom">
          <div className="security-status">
            <span className="status-dot"></span>
            SYSTEM STATUS
            <strong>READY</strong>
          </div>

          <small>Jefferson Wheel Cipher v1.0</small>
        </div>
      </aside>

      {/* MAIN DASHBOARD */}
      <main className="main" id="dashboard-top">

        {/* HEADER */}
        <header className="topbar">
          <div>
            <p className="breadcrumb">
              CRYPTLAB / DASHBOARD
            </p>

            <h1>
              Jefferson Wheel <span>Simulator</span>
            </h1>
          </div>

          <div className="user-profile">
            <div className="avatar">R</div>

            <div>
              <strong>Admin</strong>
              <small>Project Workspace</small>
            </div>
          </div>
        </header>

        {/* WELCOME */}
        <section className="welcome">
          <div>
            <span className="eyebrow">
              CRYPTOGRAPHY LABORATORY
            </span>

            <h2>
              Explore the Art of <span>Secret Messages.</span>
            </h2>

            <p>
              Experience historical encryption technology through an
              interactive Jefferson Wheel Cipher simulator.
            </p>
          </div>

          <div className="welcome-icon">⚙</div>
        </section>

        {/* STATISTICS */}
        <section className="stats">
          <div className="stat-card">
            <span>◉</span>
            <small>CIPHER TYPE</small>
            <h3>Jefferson Wheel</h3>
          </div>

          <div className="stat-card">
            <span>◎</span>
            <small>WHEEL COUNT</small>
            <h3>{wheelCount} Wheels</h3>
          </div>

          <div className="stat-card">
            <span>⬡</span>
            <small>OPERATIONS</small>
            <h3>Encrypt / Decrypt</h3>
          </div>
        </section>

        {/* CIPHER WORKSPACE */}
        <section className="workspace" id="workspace-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                INTERACTIVE WORKSPACE
              </span>

              <h2>Cipher Operations</h2>
            </div>

            <span className="live-label">
              ● SIMULATOR
            </span>
          </div>

          {/* TABS */}
          <div className="operation-tabs">
            <button
              className={
                mode === "encrypt" ? "tab selected" : "tab"
              }
              onClick={() => changeMode("encrypt")}
            >
              ↗ Encryption
            </button>

            <button
              className={
                mode === "decrypt" ? "tab selected" : "tab"
              }
              onClick={() => changeMode("decrypt")}
            >
              ↙ Decryption
            </button>
          </div>

          <div className="input-grid">

            {/* MESSAGE INPUT */}
            <div className="input-panel">
              <label>
                {mode === "encrypt"
                  ? "PLAIN TEXT"
                  : "ENCRYPTED TEXT"}
              </label>

              <textarea
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  setNotice("");
                }}
                placeholder="Enter your message here..."
              />

              <div className="input-footer">
                <span>{message.length} characters</span>

                <button onClick={clearText}>
                  Clear text ×
                </button>
              </div>
            </div>

            {/* SETTINGS */}
            <div className="settings-panel">
              <label>WHEEL CONFIGURATION</label>

              <h3>Number of Wheels</h3>

              <select
                value={wheelCount}
                onChange={(e) =>
                  setWheelCount(Number(e.target.value))
                }
              >
                <option value="10">10 Wheels</option>
                <option value="15">15 Wheels</option>
                <option value="20">20 Wheels</option>
                <option value="26">26 Wheels</option>
                <option value="36">36 Wheels</option>
              </select>

              <p>
                Choose the number of wheels for your simulation.
              </p>

              <h3 className="offset-heading">
                Rotation Offset
              </h3>

              <input
                className="offset-input"
                type="number"
                min="1"
                max="25"
                value={offset}
                onChange={(e) =>
                  setOffset(
                    e.target.value === ""
                      ? ""
                      : Number(e.target.value)
                  )
                }
              />

              <p>
                Choose a rotation value between 1 and 25.
              </p>

              <button
                className="process-btn"
                onClick={handleProcess}
                disabled={loading}
              >
                {loading
                  ? "Processing..."
                  : mode === "encrypt"
                    ? "Encrypt Message →"
                    : "Decrypt Message →"}
              </button>
            </div>
          </div>

          {notice && (
            <div className="notice">
              {notice}
            </div>
          )}

          {/* OUTPUT */}
          {result && (
            <div className="result-panel">
              <div className="result-heading">
                <div>
                  <span className="eyebrow">
                    CIPHER OUTPUT
                  </span>

                  <h3>
                    {mode === "encrypt"
                      ? "Encrypted Message"
                      : "Decrypted Message"}
                  </h3>
                </div>

                <button
                  className="copy-btn"
                  onClick={copyResult}
                >
                  Copy Result
                </button>
              </div>

              <div className="result-box">
                {result}
              </div>

              <p className="result-info">
                {steps.length} letters processed ·
                {wheelCount} wheels · Offset {offset}
              </p>
            </div>
          )}
        </section>

        {/* ANIMATED STEP EXPLANATION */}
        {steps.length > 0 && activeStep && (
          <section
            className="animation-section"
            id="animation-section"
          >
            <div className="section-heading">
              <div>
                <span className="eyebrow">
                  LIVE CIPHER ANIMATION
                </span>

                <h2>Watch the Wheel in Action</h2>
              </div>

              <span className="live-label">
                ● LIVE
              </span>
            </div>

            <div className="animation-card">
              <div className="animation-info">
                <div>
                  <small>CHARACTER POSITION</small>
                  <h3>
                    {activeStep.position} / {steps.length}
                  </h3>
                </div>

                <div>
                  <small>ACTIVE WHEEL</small>
                  <h3>
                    WHEEL {activeStep.wheel}
                  </h3>
                </div>
              </div>

              <div className="character-animation">
                <div className="character-box">
                  <small>INPUT LETTER</small>
                  <strong>{activeStep.input}</strong>
                </div>

                <div className="animation-arrow">
                  ⟶
                </div>

                <div className="character-box output-character">
                  <small>OUTPUT LETTER</small>
                  <strong key={currentStep}>
                    {activeStep.output}
                  </strong>
                </div>
              </div>

              <div className="wheel-animation">
                <div className="wheel-animation-heading">
                  <strong>Wheel Alphabet</strong>

                  <span>
                    Offset: {activeStep.offset}
                  </span>
                </div>

                <div className="animated-strip">
                  <div
                    className="animated-track"
                    style={{
                      transform: `translateX(calc(50% - ${
                        activeStep.wheel_alphabet.indexOf(
                          activeStep.output
                        ) * 34
                      }px - 17px))`,
                    }}
                  >
                    {activeStep.wheel_alphabet
                      .split("")
                      .map((letter, index) => (
                        <span
                          key={index}
                          className={
                            letter === activeStep.output
                              ? "active-wheel-letter"
                              : ""
                          }
                        >
                          {letter}
                        </span>
                      ))}
                  </div>
                </div>

                <p className="wheel-caption">
                  The alphabet strip moves to align the current
                  output letter.
                </p>
              </div>

              <div className="animation-progress">
                <div
                  className="progress-fill"
                  style={{
                    width: `${
                      ((currentStep + 1) / steps.length) * 100
                    }%`,
                  }}
                />
              </div>

              <p className="progress-label">
                Step {currentStep + 1} of {steps.length}
              </p>

              <div className="animation-controls">
                <button
                  onClick={() => {
                    setIsPlaying(false);
                    setCurrentStep((previous) =>
                      Math.max(0, previous - 1)
                    );
                  }}
                  disabled={currentStep === 0}
                >
                  ← Previous
                </button>

                <button
                  className="play-control"
                  onClick={() => {
                    if (
                      currentStep === steps.length - 1 &&
                      !isPlaying
                    ) {
                      setCurrentStep(0);
                      setIsPlaying(true);
                    } else {
                      setIsPlaying(!isPlaying);
                    }
                  }}
                >
                  {isPlaying ? "Ⅱ Pause" : "▶ Play"}
                </button>

                <button
                  onClick={() => {
                    setIsPlaying(false);
                    setCurrentStep((previous) =>
                      Math.min(steps.length - 1, previous + 1)
                    );
                  }}
                  disabled={currentStep === steps.length - 1}
                >
                  Next →
                </button>
              </div>
            </div>
          </section>
        )}

        {/* WHEEL DISPLAY */}
        <section className="wheel-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                VISUAL DEMONSTRATION
              </span>

              <h2>Inside the Jefferson Wheels</h2>
            </div>

            <span className="live-label">
              ALPHABET SYSTEM
            </span>
          </div>

          <div className="wheel-display">
            {steps.length > 0
              ? steps
                  .filter(
                    (step, index, array) =>
                      array.findIndex(
                        (item) => item.wheel === step.wheel
                      ) === index
                  )
                  .slice(0, 5)
                  .map((step) => (
                    <div
                      className="wheel-row"
                      key={step.wheel}
                    >
                      <span className="wheel-number">
                        WHEEL {String(step.wheel).padStart(2, "0")}
                      </span>

                      <div className="letters">
                        {step.wheel_alphabet
                          .split("")
                          .map((letter, index) => (
                            <span key={index}>
                              {letter}
                            </span>
                          ))}
                      </div>
                    </div>
                  ))
              : [0, 1, 2, 3, 4].map((wheel) => (
                  <div className="wheel-row" key={wheel}>
                    <span className="wheel-number">
                      WHEEL {String(wheel + 1).padStart(2, "0")}
                    </span>

                    <div className="letters">
                      {"ABCDEFGHIJKLMNOPQRSTUVWXYZ"
                        .split("")
                        .map((letter, index) => (
                          <span key={index}>
                            {letter}
                          </span>
                        ))}
                    </div>
                  </div>
                ))}

            <p className="wheel-caption">
              Actual wheel arrangements are displayed after
              processing a message.
            </p>
          </div>
        </section>

        {/* PROCESSING TABLE */}
        {steps.length > 0 && (
          <section className="steps-section">
            <div className="section-heading">
              <div>
                <span className="eyebrow">
                  OPERATION DETAILS
                </span>

                <h2>Character Processing Steps</h2>
              </div>
            </div>

            <div className="steps-table-wrapper">
              <table className="steps-table">
                <thead>
                  <tr>
                    <th>Position</th>
                    <th>Wheel</th>
                    <th>Input</th>
                    <th>Output</th>
                    <th>Offset</th>
                  </tr>
                </thead>

                <tbody>
                  {steps.map((step) => (
                    <tr key={step.position}>
                      <td>{step.position}</td>
                      <td>{step.wheel}</td>
                      <td>{step.input}</td>
                      <td>{step.output}</td>
                      <td>{step.offset}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* HOW IT WORKS */}
        <section
          className="learning-section"
          id="how-it-works-section"
        >
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                LEARNING CENTER
              </span>

              <h2>How Jefferson Wheel Cipher Works</h2>
            </div>

            <span className="live-label">
              CIPHER GUIDE
            </span>
          </div>

          <div className="learning-card">
            <h3>What is a Jefferson Wheel Cipher?</h3>

            <p>
              The Jefferson Wheel Cipher is a historical encryption
              concept associated with Thomas Jefferson. It uses
              rotating alphabet wheels to transform readable text
              into an encrypted message.
            </p>

            <p>
              In this educational simulator, each wheel has a
              shuffled alphabet. A rotation offset determines how
              far a character moves within its selected wheel.
            </p>
          </div>

          <div className="learning-card">
            <h3>Encryption Process</h3>

            <div className="learning-steps">
              <div className="learning-step">
                <span>01</span>
                <div>
                  <strong>Enter Plain Text</strong>
                  <p>
                    The user enters a readable message, such as
                    HELLO WORLD.
                  </p>
                </div>
              </div>

              <div className="learning-step">
                <span>02</span>
                <div>
                  <strong>Select a Wheel</strong>
                  <p>
                    The simulator selects a wheel using the
                    alphabetic character position and wheel count.
                  </p>
                </div>
              </div>

              <div className="learning-step">
                <span>03</span>
                <div>
                  <strong>Find the Character</strong>
                  <p>
                    The input character's index is found in the
                    selected wheel's shuffled alphabet.
                  </p>
                </div>
              </div>

              <div className="learning-step">
                <span>04</span>
                <div>
                  <strong>Apply Rotation Offset</strong>
                  <p>
                    The character moves forward by the selected
                    offset in the wheel alphabet.
                  </p>
                </div>
              </div>

              <div className="learning-step">
                <span>05</span>
                <div>
                  <strong>Generate Cipher Text</strong>
                  <p>
                    The character at the new index becomes the
                    encrypted output character.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="learning-card">
            <h3>Decryption Process</h3>

            <p>
              Decryption reverses the encryption operation.
              The simulator selects the same wheel, finds the
              encrypted character's index, and moves backward
              by the same offset.
            </p>

            <p>
              The original message can be recovered when the
              same wheel arrangements, wheel count, and offset
              are used.
            </p>
          </div>

          <div className="learning-card">
            <h3>Mathematical Formula</h3>

            <div className="formula-box">
              <span>Encryption</span>
              <code>New Index = (Old Index + Offset) mod 26</code>
            </div>

            <div className="formula-box">
              <span>Decryption</span>
              <code>Old Index = (New Index - Offset + 26) mod 26</code>
            </div>

            <p>
              The modulo 26 operation keeps the index within
              the 26 letters of the English alphabet.
            </p>
          </div>

          <div className="learning-card">
            <h3>Example: Rotation Offset = 3</h3>

            <p>
              Suppose a character has index 4 in its selected
              wheel alphabet. With an encryption offset of 3:
            </p>

            <div className="example-result">
              <div>
                <small>OLD INDEX</small>
                <strong>4</strong>
              </div>

              <span>+</span>

              <div>
                <small>OFFSET</small>
                <strong>3</strong>
              </div>

              <span>=</span>

              <div>
                <small>NEW INDEX</small>
                <strong>7</strong>
              </div>
            </div>

            <p>
              The character at index 7 in that wheel's alphabet
              becomes the encrypted character.
            </p>
          </div>

          <div className="learning-card">
            <h3>Important Project Details</h3>

            <ul className="learning-list">
              <li>
                The English alphabet contains 26 letters.
              </li>
              <li>
                The project supports 10, 15, 20, 26, and 36 wheels.
              </li>
              <li>
                Wheel alphabets are generated using a
                deterministic shuffle.
              </li>
              <li>
                Spaces and punctuation are preserved and are
                not counted as alphabetic characters.
              </li>
              <li>
                The same wheel configuration and offset are
                required for successful decryption.
              </li>
            </ul>

            <p className="learning-note">
              Note: This project is an educational Jefferson-style
              wheel cipher simulation. Its shuffled-wheel and
              offset-based algorithm is not an exact reproduction
              of the original historical mechanism.
            </p>
          </div>
        </section>

        {/* CIPHER HISTORY */}
        <section
          className="learning-section"
          id="history-section"
        >
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                CRYPTOGRAPHY HISTORY
              </span>

              <h2>History of the Jefferson Wheel Cipher</h2>
            </div>
          </div>

          <div className="learning-card">
            <h3>Thomas Jefferson and the Wheel Cipher</h3>

            <p>
              Thomas Jefferson is associated with an early
              cipher device based on alphabet wheels. The
              concept allowed letters to be arranged on
              individual rotating wheels to create coded
              messages.
            </p>

            <p>
              The wheel-based approach provided a different
              way to organize letters and perform encryption
              compared with simpler substitution methods.
            </p>
          </div>

          <div className="learning-card">
            <h3>Why Is It Important?</h3>

            <p>
              The Jefferson Wheel Cipher is an interesting
              example of historical cryptography. It helps
              students understand substitution, alphabet
              arrangements, rotation, and the importance
              of using matching encryption settings.
            </p>
          </div>

          <div className="learning-card">
            <h3>Our Project</h3>

            <p>
              CRYPTLAB demonstrates the basic educational
              idea of wheel-based encryption through a
              React frontend and a Python FastAPI backend.
              Users can encrypt and decrypt messages,
              configure wheels, choose an offset, and
              observe character-by-character processing.
            </p>
          </div>
        </section>

        {/* FOOTER */}
        <footer>
          CRYPTLAB © 2026
          <span> • </span>
          INFORMATION SECURITY PROJECT
          <span> • </span>
          JEFFERSON WHEEL CIPHER
        </footer>

      </main>
    </div>
  );
}

export default App;
