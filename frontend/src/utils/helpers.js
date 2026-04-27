export function getAvatarEmoji(avatar) {
    const avatars = {
        avatar_01: '🎮', avatar_02: '🚀', avatar_03: '⚡',
        avatar_04: '🔥', avatar_05: '🎯', avatar_06: '🏆',
        avatar_07: '💎', avatar_08: '🌟', avatar_09: '🎪',
        avatar_10: '🦊'
    };
    return avatars[avatar] || '🎮';
}

export function getGameEmoji(slug) {
    const emojis = {
        'tic-tac-toe': '❌', 'snake': '🐍', 'memory-cards': '🃏',
        'flappy-bird': '🐦', 'endless-runner': '🏃', 'car-dodger': '🚗',
        'snake-ladder': '🎲', 'racing': '🏎️', 'drawing': '🎨'
    };
    return emojis[slug] || '🎮';
}
