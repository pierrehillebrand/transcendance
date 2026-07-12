import "../game.css"

type LifeBarProps = {
  hp: number;
  maxHp: number;
};

export default function LifeBar({ hp, maxHp }: LifeBarProps) {
  const percentage = (hp / maxHp) * 100;

  return (
    <div className="life-bar-container rounded-full">
      <div
        className="life-bar rounded-full"
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}

//use it like this <LifeBar hp={playerPokemon?.hp} maxHp={playerPokemon?.maxHp} />