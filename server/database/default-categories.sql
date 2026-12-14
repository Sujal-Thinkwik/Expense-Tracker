-- Adds Expense Tracker's default categories to every existing account,
-- and automatically creates them whenever a new account is inserted.

INSERT INTO categories (user_id, name, type, color, description)
SELECT u.id, defaults.name, defaults.type::transaction_type, defaults.color, defaults.description
FROM users u
CROSS JOIN (VALUES
  ('Salary', 'CREDIT', 'green', 'Salary income'),
  ('Freelancing', 'CREDIT', 'teal', 'Freelance income'),
  ('Bank Interest', 'CREDIT', 'blue', 'Interest earned from bank accounts'),
  ('House Rent', 'DEBIT', 'violet', 'Home and rent expenses'),
  ('Food', 'DEBIT', 'orange', 'Food and groceries'),
  ('Travelling', 'DEBIT', 'cyan', 'Travel and transport expenses')
) AS defaults(name, type, color, description)
ON CONFLICT (user_id, name, type) DO NOTHING;

CREATE OR REPLACE FUNCTION create_default_expense_categories()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO categories (user_id, name, type, color, description)
  VALUES
    (NEW.id, 'Salary', 'CREDIT', 'green', 'Salary income'),
    (NEW.id, 'Freelancing', 'CREDIT', 'teal', 'Freelance income'),
    (NEW.id, 'Bank Interest', 'CREDIT', 'blue', 'Interest earned from bank accounts'),
    (NEW.id, 'House Rent', 'DEBIT', 'violet', 'Home and rent expenses'),
    (NEW.id, 'Food', 'DEBIT', 'orange', 'Food and groceries'),
    (NEW.id, 'Travelling', 'DEBIT', 'cyan', 'Travel and transport expenses')
  ON CONFLICT (user_id, name, type) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS users_create_default_categories ON users;

CREATE TRIGGER users_create_default_categories
AFTER INSERT ON users
FOR EACH ROW
EXECUTE FUNCTION create_default_expense_categories();
