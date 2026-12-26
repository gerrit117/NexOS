package main

import (
	"context"
	"encoding/json"
	"os"
	"time"

	"github.com/gerrit117/nexos/internal/smart"
)

func run() error {
	ctx, cancel := context.WithTimeout(context.Background(), 4*time.Minute)
	defer cancel()
	snapshot, err := smart.Collect(ctx)
	if err != nil {
		return err
	}
	b, err := json.Marshal(snapshot)
	if err != nil {
		return err
	}
	path := smart.Cache + ".tmp"
	if err = os.WriteFile(path, b, 0640); err != nil {
		return err
	}
	return os.Rename(path, smart.Cache)
}
func main() {
	if len(os.Args) != 1 || run() != nil {
		os.Exit(1)
	}
}
