package isbn

_digit: "[0-9]"

_isbn10: "(\(_digit)){9}[0-9Xx]"

// Ten-digit ISBN. The last character may be X.
#ISBN10: string & =~"^\(_isbn10)$"

_isbn13: "97[89](\(_digit)){10}"

// Thirteen-digit ISBN. Prefix 978 or 979.
#ISBN13: string & =~"^\(_isbn13)$"

// Either `#ISBN10` or `#ISBN13`.
#ISBN: #ISBN10 | #ISBN13

_cuedoc: examples: {
	// Check-digit may be `X`. Digits only; no hyphens.
	ten: #ISBN10 & "0306406152"
	// Prefix 978. Digits only; no hyphens.
	thirteen: #ISBN13 & "9780306406157"
}


