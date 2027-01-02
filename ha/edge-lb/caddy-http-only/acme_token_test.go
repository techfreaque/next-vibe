package caddytls

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/caddyserver/certmagic"
	"go.uber.org/zap"
	"go.uber.org/zap/zaptest/observer"
)

// The paths are the ones a scanner asked for on 2027-01-02, and one real token.
func TestOnlyTokenPathsAreACMEChallenges(t *testing.T) {
	const prefix = "/.well-known/acme-challenge/"
	for path, looksUp := range map[string]bool{
		prefix + "":                                            false,
		prefix + "install.php":                                 false,
		prefix + "wp-login.php":                                false,
		prefix + "iR7SzrsOUEP.php":                             false,
		prefix + "abcdefghijklmnopqrstu":                       false,
		prefix + "abcdefghijklmnopqrstuv":                      true,
		prefix + "evaGxfADs6pSRb2LAv9IZf17Dt3juxGJ-PCt92wr-oA": true,
	} {
		core, logs := observer.New(zap.WarnLevel)
		logger := zap.New(core)
		config := certmagic.NewDefault()
		config.Storage = &certmagic.FileStorage{Path: t.TempDir()}
		issuer := &ACMEIssuer{}
		issuer.issuer = certmagic.NewACMEIssuer(config, certmagic.ACMEIssuer{Logger: logger})
		config.Issuers = []certmagic.Issuer{issuer}
		app := &TLS{logger: logger, Automation: &AutomationConfig{
			defaultPublicAutomationPolicy: &AutomationPolicy{magic: config},
		}}

		request := httptest.NewRequest(http.MethodGet, "http://example.com"+path, nil)
		handled := app.HandleHTTPChallenge(httptest.NewRecorder(), request)

		if handled {
			t.Errorf("%s: answered an unknown token", path)
		}
		if got := logs.FilterMessage("looking up info for HTTP challenge").Len() > 0; got != looksUp {
			t.Errorf("%s: looked up = %v, want %v", path, got, looksUp)
		}
	}
}
