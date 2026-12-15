package config

type AlertmanagerConfig struct {
	// The api version of Alertmanager.
	APIVersion AlertmanagerAPIVersion `yaml:"api_version"`
}
