import { useState, useEffect, useRef } from "react";
import confetti from "canvas-confetti";
import "./MathsGame.css";

export default function MathsGame() {
  const [target, setTarget] = useState(0);
  const [numbers, setNumbers] = useState([]);
  const [selected, setSelected] = useState([]);
  const [isCorrect, setIsCorrect] = useState(false);
  const [equation, setEquation] = useState(0);
  const [level, setLevel] = useState(1);

  const maxSelections = Math.min(2 + level - 1, 4); // user can select max 2-4 numbers
  const solutionCount = useRef(maxSelections); // store how many numbers can form target

  // Generate game
  const generateGame = () => {
    const minTarget = 10 + level * 5;
    const maxTarget = 20 + level * 10;
    const newTarget = Math.floor(Math.random() * (maxTarget - minTarget + 1)) + minTarget;

    // Generate 8 numbers but only solutionCount of them sum to target
    solutionCount.current = maxSelections;

    const solutionNums = [];
    let remaining = newTarget;
    for (let i = 0; i < solutionCount.current - 1; i++) {
      const num = Math.floor(Math.random() * (remaining - (solutionCount.current - i - 1))) + 1;
      solutionNums.push(num);
      remaining -= num;
    }
    solutionNums.push(remaining);

    // Fill remaining buttons to make 8 total
    const extraNums = [];
    while (solutionNums.length + extraNums.length < 8) {
      const num = Math.floor(Math.random() * 15) + 1;
      if (!solutionNums.includes(num) && !extraNums.includes(num)) extraNums.push(num);
    }

    const allNumbers = [...solutionNums, ...extraNums].sort(() => Math.random() - 0.5);

    setTarget(newTarget);
    setNumbers(allNumbers);
    setSelected([]);
    setIsCorrect(false);
    setEquation(0);
  };

  useEffect(() => {
    // schedule after current render cycle
    const timer = setTimeout(() => {
      generateGame();
    }, 0);

    return () => clearTimeout(timer); // cleanup
  }, []);


  useEffect(() => {
    if (isCorrect) {
      setTimeout(() => {
        setLevel((prev) => prev + 1);
        generateGame();
      }, 2000);
    }
  }, [isCorrect]);

  const launchConfetti = () => {
    confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
  };

  const toggleSelect = (index) => {
    let updated;
    if (selected.includes(index)) {
      updated = selected.filter((i) => i !== index);
    } else {
      if (selected.length >= solutionCount.current) return; // limit reached
      updated = [...selected, index];
    }

    setSelected(updated);

    const sum = updated.reduce((acc, i) => acc + numbers[i], 0);
    setEquation(sum);

    if (sum === target) {
      setIsCorrect(true);
      launchConfetti();
    } else {
      setIsCorrect(false);
    }
  };

  return (
    <div className="game-container fade-in">
      <h2 className="level">Level: {level}</h2>
      <h1 className="title">🎯 Make This Number</h1>
      <div className="target-box pop">{target}</div>

      {selected.length > 0 && (
        <div className="equation-box fade-in">Current Sum: {equation}</div>
      )}

      <br></br>
      <div className="grid">
        {numbers.map((num, i) => {
          const isSelected = selected.includes(i);

          let btnClass = "num-btn";
          if (isCorrect && isSelected) btnClass += " correct";
          else if (isSelected && !isCorrect) btnClass += " wrong";

          return (
            <button
              key={i}
              className={btnClass}
              disabled={isCorrect && !isSelected}
              onClick={() => toggleSelect(i)}
            >
              {num}
            </button>
          );
        })}
      </div>

      {isCorrect && <div className="congrats fade-in">🎉 Correct! 🎉</div>}

      <button className="new-btn" onClick={generateGame}>
        New Round
      </button>
    </div>
  );
}
