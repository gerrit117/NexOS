package storage

import "slices"

// Template numbers are local to one preview. Names and full paths stay in the browser.
type TemplateLink struct {
	Share     string `json:"share"`
	Pool      string `json:"pool"`
	Templates []int  `json:"templates"`
}

func (l TemplateLink) valid() bool {
	if l.Share == "" || len(l.Templates) == 0 || len(l.Templates) > 512 {
		return false
	}
	prev := -1
	for _, i := range l.Templates {
		if i <= prev || i >= 512 {
			return false
		}
		prev = i
	}
	return true
}

func (r *UnraidReport) applyTemplates(links []TemplateLink) {
	index := map[string]int{}
	for i, s := range r.Shares {
		index[s.Name] = i
	}
	for _, l := range links {
		i, found := index[l.Share]
		if !found {
			i = len(r.Shares)
			index[l.Share] = i
			r.Shares = append(r.Shares, ShareHint{Name: l.Share, Uses: []string{}, Locations: []string{}, Issue: "Freigaberegel fehlt"})
		}
		s := &r.Shares[i]
		s.Templates = append(s.Templates, l.Templates...)
		if l.Pool != "" && !slices.Contains(s.Direct, l.Pool) {
			s.Direct = append(s.Direct, l.Pool)
			if found && len(s.Locations) > 0 && !slices.Contains(s.Locations, l.Pool) {
				s.Issue = "Vorlage verweist auf einen anderen Pool"
			}
		}
	}
	for i := range r.Shares {
		s := &r.Shares[i]
		slices.Sort(s.Templates)
		s.Templates = slices.Compact(s.Templates)
		slices.Sort(s.Direct)
	}
}
