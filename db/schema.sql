CREATE TABLE IF NOT EXISTS verbs (
    verb TEXT PRIMARY KEY,
    verbHiragana TEXT NOT NULL,
    verbRomaji TEXT NOT NULL,
    definition TEXT,
    type TEXT NOT NULL,
    CONSTRAINT type_check
        CHECK (type in ('godan', 'ichidan', 'irregular'))
);