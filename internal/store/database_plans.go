package store

import (
	"context"
	"crypto/rand"
)

type DBPlan struct {
	LastState string `json:"lastState,omitempty"`
	Engine    string `json:"engine"`
	Database  string `json:"database"`
	Target    string `json:"target"`
	Clock     string `json:"clock"`
	Revision  string `json:"revision"`
	Next      int64  `json:"next"`
	Last      int64  `json:"last"`
	Owner     int64  `json:"-"`
	Sealed    string `json:"-"`
}

func (s *Store) DBPlans(ctx context.Context) ([]DBPlan, error) {
	rows, err := s.db.QueryContext(ctx, "SELECT engine,db_name,target,clock,revision,next_run,last_job,owner,sealed,COALESCE((SELECT state FROM jobs WHERE id=last_job),'') FROM app_database_plans ORDER BY next_run,db_name")
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	list := []DBPlan{}
	for rows.Next() {
		var p DBPlan
		if err := rows.Scan(&p.Engine, &p.Database, &p.Target, &p.Clock, &p.Revision, &p.Next, &p.Last, &p.Owner, &p.Sealed, &p.LastState); err != nil {
			return nil, err
		}
		list = append(list, p)
	}
	return list, rows.Err()
}

func (s *Store) SaveDBPlan(ctx context.Context, p DBPlan, remove bool) error {
	if remove {
		return s.jobExec(ctx, "DELETE FROM app_database_plans WHERE engine=? AND db_name=? AND revision=?", p.Engine, p.Database, p.Revision)
	}
	if p.Revision == "" {
		return s.jobExec(ctx, "INSERT INTO app_database_plans(engine,db_name,target,clock,revision,next_run,owner,sealed) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT DO NOTHING", p.Engine, p.Database, p.Target, p.Clock, rand.Text(), p.Next, p.Owner, p.Sealed)
	}
	return s.jobExec(ctx, "UPDATE app_database_plans SET target=?,clock=?,revision=?,next_run=?,owner=?,sealed=? WHERE engine=? AND db_name=? AND revision=?", p.Target, p.Clock, rand.Text(), p.Next, p.Owner, p.Sealed, p.Engine, p.Database, p.Revision)
}

func (s *Store) SetDBRun(ctx context.Context, p DBPlan, next, job int64) error {
	return s.jobExec(ctx, "UPDATE app_database_plans SET next_run=?,last_job=? WHERE engine=? AND db_name=? AND revision=? AND next_run=?", next, job, p.Engine, p.Database, p.Revision, p.Next)
}
