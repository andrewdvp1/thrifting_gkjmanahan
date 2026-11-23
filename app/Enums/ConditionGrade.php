<?php

namespace App\Enums;

enum ConditionGrade: string
{
    case LikeNew = '9.5/10';
    case VeryGood = '9/10';
    case GoodWithMinorDefect = '8/10';

    public function label(): string
    {
        return match ($this) {
            self::LikeNew => 'Like New (9.5/10)',
            self::VeryGood => 'Very Good (9/10)',
            self::GoodWithMinorDefect => 'Good with Minor Defect (8/10)',
        };
    }

    public function shortLabel(): string
    {
        return $this->value;
    }
}
