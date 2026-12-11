import './Avatar.css';

// Palette d'avatar : couleurs vives mais sobres, attribuées de façon
// déterministe selon le nom pour rester stable d'un rendu à l'autre.
const AVATAR_COLORS = ['#2563eb', '#7c3aed', '#0d9488', '#d97706', '#db2777', '#4f46e5'];

function colorForName(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % 100000;
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

// Initiales : premières lettres des deux premiers mots du nom.
function initialsForName(name) {
  const parts = name.trim().split(/\s+/);
  const initials = parts.slice(0, 2).map((part) => part.charAt(0));
  return initials.join('').toUpperCase();
}

export default function Avatar({ name, size = 32 }) {
  return (
    <span
      className="avatar"
      style={{
        width: size,
        height: size,
        backgroundColor: colorForName(name),
        fontSize: Math.max(10, Math.round(size * 0.38)),
      }}
      aria-hidden="true"
    >
      {initialsForName(name)}
    </span>
  );
}
