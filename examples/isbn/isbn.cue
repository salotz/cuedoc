// ISBN-10 and ISBN-13 identifiers.
//
// Digit strings only. No hyphens. Check digits are constrained as
// decimal digits, not verified against the weighted checksum.
package isbn

_digit:  "[0-9]"
_isbn10: "(\(_digit)){9}[0-9Xx]"
_isbn13: "97[89](\(_digit)){10}"

// Ten-digit ISBN. The last character may be X.
#ISBN10: string & =~"^\(_isbn10)$"

// Thirteen-digit ISBN. Prefix 978 or 979.
#ISBN13: string & =~"^\(_isbn13)$"

// Either ISBN-10 or ISBN-13.
#ISBN: #ISBN10 | #ISBN13

_cuedoc: {
	examples: {
		ten:      #ISBN10 & "0306406152"
		thirteen: #ISBN13 & "9780306406157"
		either:   #ISBN & "9780140449136"
	}
}
