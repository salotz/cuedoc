// Geometry primitives for extractor tests.
package basic

// A point on a plane.
#Point: {
	// Horizontal position.
	x: int

	// Vertical position.
	y: int
}

// A name that starts with an uppercase letter.
#Name: string & =~"^[A-Z]"

_cuedoc: {
	examples: {
		origin: #Point & {
			x: 0
			y: 0
		}
		title: #Name & "North"
	}
}
