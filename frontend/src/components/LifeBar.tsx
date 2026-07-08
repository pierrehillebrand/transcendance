type LifeBarProps = {
  hp: number;
  maxHp: number;
};

export default function LifeBar({ hp, maxHp }: LifeBarProps) {
  const percentage = (hp / maxHp) * 100;

  return (
    <div className="life-bar-container">
      <div
        className="life-bar"
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}

//use it like this <LifeBar hp={playerPokemon?.hp} maxHp={playerPokemon?.maxHp} />