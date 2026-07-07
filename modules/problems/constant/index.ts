export const DIFFICULTIES = ["EASY", "MEDIUM", "HARD"];
export const ITEMS_PER_PAGE = 5;

export const DEFAULT_FILTER_VALUES = {
    search: "",
    difficulty: "ALL",
    tag: "ALL",
}

export const LANGUAGE_OPTIONS = [
    { value: 'CPP', label: 'C++' },
    { value: 'PYTHON', label: 'Python' },
];

export const DIFFICULTY_COLORS = {
    EASY: "bg-green-100 text-green-800 hover:bg-green-100",
    MEDIUM: "bg-yellow-100 text-yellow-800 hover:bg-yellow-100",
    HARD: "bg-red-100 text-red-800 hover:bg-red-100",
};

export const getEditorLanguage = (language: string) => {
    const lang = (language || 'cpp').toLowerCase();
    if (lang === 'cpp') return 'cpp';
    return lang;
}


export const getDifficultyColor = (difficulty: keyof typeof DIFFICULTY_COLORS) => {
    return DIFFICULTY_COLORS[difficulty] || "";
};

export const EDITOR_OPTIONS = {
    minimap: { enabled: false },
    fontSize: 16,
    lineNumbers: 'on',
    roundedSelection: false,
    scrollBeyondLastLine: false,
    automaticLayout: true,
    tabSize: 2,
    wordWrap: 'on',
};