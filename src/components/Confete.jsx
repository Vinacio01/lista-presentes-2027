export default function Confete() {
  const cores = ['#C9A227', '#4D6A26', '#A9C97B', '#E8CE6B', '#7E9B4E'];
  return (
    <div className="conf" aria-hidden="true">
      {Array.from({ length: 28 }, (_, k) => (
        <i key={k} style={{
          left: `${Math.random() * 100}%`,
          background: cores[k % cores.length],
          animationDuration: `${1.8 + Math.random() * 1.4}s`,
          animationDelay: `${Math.random() * 0.6}s`
        }} />
      ))}
    </div>
  );
}
