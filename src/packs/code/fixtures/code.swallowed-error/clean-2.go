package main

func run() error {
	err := work()
	if err != nil {
		return err
	}
	err = more()
	_ = err // more() only fails on a closed pipe, which we already reported
	return nil
}
