package store

import "context"

type AppPlanRow struct{ ID, Data, Secret string }

func (s *Store) AppPlans(ctx context.Context) ([]AppPlanRow, error) {
	rows, e := s.db.QueryContext(ctx, "SELECT id,data,secret FROM app_plans ORDER BY id")
	if e != nil {
		return nil, e
	}
	defer rows.Close()
	var out []AppPlanRow
	for rows.Next() {
		var r AppPlanRow
		if e = rows.Scan(&r.ID, &r.Data, &r.Secret); e != nil {
			return nil, e
		}
		out = append(out, r)
	}
	return out, rows.Err()
}
func (s *Store) WriteAppPlan(ctx context.Context, r AppPlanRow) error {
	_, e := s.db.ExecContext(ctx, "INSERT INTO app_plans(id,data,secret) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data,secret=excluded.secret", r.ID, r.Data, r.Secret)
	return e
}
func (s *Store) DeleteAppPlan(ctx context.Context, id string) error {
	_, e := s.db.ExecContext(ctx, "DELETE FROM app_plans WHERE id=?", id)
	return e
}
